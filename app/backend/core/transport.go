// Package core implements the mocom desktop backend: multi-connection
// serial / websocket / tcp / udp transports plus native file dialogs.
package core

import (
	"encoding/base64"
	"fmt"
	"io"
	"sync"
	"time"

	"github.com/wailsapp/wails/v3/pkg/application"
)

// Connection kinds.
const (
	KindSerial    = "serial"
	KindWebsocket = "websocket"
	KindTCP       = "tcp"
	KindUDP       = "udp"
)

const (
	dialTimeout  = 15 * time.Second
	writeTimeout = 10 * time.Second
)

// PortInfo describes an available serial port.
type PortInfo struct {
	Name string `json:"name"`
	Path string `json:"path"`
}

// ConnConfig is the union of all per-kind connection options. The Kind field
// selects which subset is actually used.
type ConnConfig struct {
	Kind string `json:"kind"`

	// serial
	Port        string  `json:"port"`
	BaudRate    int     `json:"baudRate"`
	DataBits    int     `json:"dataBits"`
	StopBits    float64 `json:"stopBits"`
	Parity      string  `json:"parity"`
	FlowControl string  `json:"flowControl"`

	// websocket
	URL string `json:"url"`

	// tcp / udp
	Host       string `json:"host"`
	RemotePort int    `json:"remotePort"`
	LocalPort  int    `json:"localPort"` // udp bind port; 0 = auto
	// tcp: "client" (default) | "server"
	// udp: "unicast" (default) | "broadcast" | "multicast"
	Mode string `json:"mode"`
}

// DataEvent is the payload for the mocom:data event.
type DataEvent struct {
	ID      string `json:"id"`
	DataB64 string `json:"dataB64"`
}

// StateEvent is the payload for mocom:closed / mocom:error events.
type StateEvent struct {
	ID      string `json:"id"`
	Message string `json:"message"`
}

// transport is implemented by every connection kind.
type transport interface {
	// Start launches the read loop. Received bytes go to onData; when the
	// connection terminates (peer closed, device unplugged, error), onClose is
	// called once with a human-readable reason.
	Start(onData func([]byte), onClose func(string))
	Write(data []byte) error
	Close() error
}

// TransportService owns every open connection, keyed by an id supplied by the
// frontend. All binary data crosses the Wails boundary as base64 strings.
type TransportService struct {
	mu    sync.Mutex
	conns map[string]transport
}

// NewTransportService creates an empty TransportService.
func NewTransportService() *TransportService {
	return &TransportService{conns: make(map[string]transport)}
}

// ListPorts returns serial ports currently present on the system.
func (s *TransportService) ListPorts() []PortInfo {
	return listSerialPorts()
}

// Open creates a connection of the requested kind and starts reading from it.
func (s *TransportService) Open(id string, cfg ConnConfig) error {
	if id == "" {
		return fmt.Errorf("连接 ID 为空")
	}

	s.mu.Lock()
	if _, exists := s.conns[id]; exists {
		s.mu.Unlock()
		return fmt.Errorf("连接 %s 已打开", id)
	}
	s.mu.Unlock()

	// Open outside the lock so slow dials don't block other connections.
	t, err := openTransport(cfg)
	if err != nil {
		return err
	}

	s.mu.Lock()
	if _, exists := s.conns[id]; exists {
		s.mu.Unlock()
		_ = t.Close()
		return fmt.Errorf("连接 %s 已打开", id)
	}
	s.conns[id] = t
	s.mu.Unlock()

	t.Start(
		func(b []byte) { emitData(id, b) },
		func(reason string) {
			s.remove(id, t)
			emitState("mocom:closed", id, reason)
		},
	)
	return nil
}

// Close terminates a connection and removes it from the registry.
func (s *TransportService) Close(id string) error {
	t := s.remove(id, nil)
	if t == nil {
		return fmt.Errorf("连接 %s 未打开", id)
	}
	return t.Close()
}

// Send decodes base64 and writes the raw bytes to the given connection.
func (s *TransportService) Send(id, dataB64 string) error {
	raw, err := base64.StdEncoding.DecodeString(dataB64)
	if err != nil {
		return fmt.Errorf("base64 解码失败: %w", err)
	}

	s.mu.Lock()
	t, ok := s.conns[id]
	s.mu.Unlock()
	if !ok {
		return fmt.Errorf("连接 %s 未打开", id)
	}
	return t.Write(raw)
}

// remove deletes id from the registry. When want is non-nil the entry is only
// removed if it still points at want (so a stale read-loop can't evict a newer
// connection that reused the same id). It returns the removed transport.
func (s *TransportService) remove(id string, want transport) transport {
	s.mu.Lock()
	defer s.mu.Unlock()
	t, ok := s.conns[id]
	if !ok {
		return nil
	}
	if want != nil && t != want {
		return nil
	}
	delete(s.conns, id)
	return t
}

func openTransport(cfg ConnConfig) (transport, error) {
	switch cfg.Kind {
	case KindSerial:
		return openSerial(cfg)
	case KindWebsocket:
		return openWebsocket(cfg.URL)
	case KindTCP:
		if cfg.Mode == "server" {
			return openTCPServer(cfg.Host, cfg.RemotePort)
		}
		return openTCP(cfg.Host, cfg.RemotePort)
	case KindUDP:
		if cfg.Mode == "multicast" {
			return openUDPMulticast(cfg.Host, cfg.RemotePort)
		}
		// unicast / broadcast 共用未连接的 socket（Go 默认已开启 SO_BROADCAST）
		return openUDP(cfg.Host, cfg.RemotePort, cfg.LocalPort)
	default:
		return nil, fmt.Errorf("未知连接类型: %s", cfg.Kind)
	}
}

func emitData(id string, b []byte) {
	if app := application.Get(); app != nil {
		app.Event.Emit("mocom:data", DataEvent{ID: id, DataB64: base64.StdEncoding.EncodeToString(b)})
	}
}

// writeAll writes everything in p, looping over partial writes. Stream transport
// Write calls (serial, TCP) may accept only part of the buffer, and dropping the
// tail would silently truncate data (e.g. an appended CRLF).
func writeAll(w io.Writer, p []byte) error {
	for len(p) > 0 {
		n, err := w.Write(p)
		if n > 0 {
			p = p[n:]
		}
		if err != nil {
			return err
		}
		if n == 0 {
			return io.ErrShortWrite
		}
	}
	return nil
}

func emitState(name, id, message string) {
	if app := application.Get(); app != nil {
		app.Event.Emit(name, StateEvent{ID: id, Message: message})
	}
}
