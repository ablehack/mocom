package core

import (
	"fmt"
	"net"
	"strconv"
	"sync"
)

type tcpTransport struct {
	conn net.Conn
}

func openTCP(host string, port int) (transport, error) {
	addr := net.JoinHostPort(host, strconv.Itoa(port))
	conn, err := net.DialTimeout("tcp", addr, dialTimeout)
	if err != nil {
		return nil, err
	}
	return &tcpTransport{conn: conn}, nil
}

func (t *tcpTransport) Start(onData func([]byte), onClose func(string)) {
	go func() {
		buf := make([]byte, 8192)
		for {
			n, err := t.conn.Read(buf)
			if n > 0 {
				onData(append([]byte(nil), buf[:n]...))
			}
			if err != nil {
				onClose(err.Error())
				return
			}
		}
	}()
}

func (t *tcpTransport) Write(data []byte) error {
	return writeAll(t.conn, data)
}

func (t *tcpTransport) Close() error {
	return t.conn.Close()
}

// tcpServerTransport 在本地监听端口，接受多个客户端连接。收到的数据统一走
// onData 回调；Write 则广播给所有已连接的客户端。
type tcpServerTransport struct {
	ln    net.Listener
	mu    sync.Mutex
	conns map[net.Conn]struct{}
}

func openTCPServer(host string, port int) (transport, error) {
	addr := net.JoinHostPort(host, strconv.Itoa(port))
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		return nil, err
	}
	return &tcpServerTransport{ln: ln, conns: make(map[net.Conn]struct{})}, nil
}

func (t *tcpServerTransport) Start(onData func([]byte), onClose func(string)) {
	go func() {
		for {
			conn, err := t.ln.Accept()
			if err != nil {
				onClose(err.Error())
				return
			}
			t.mu.Lock()
			t.conns[conn] = struct{}{}
			t.mu.Unlock()
			go t.serveConn(conn, onData)
		}
	}()
}

func (t *tcpServerTransport) serveConn(conn net.Conn, onData func([]byte)) {
	defer func() {
		t.mu.Lock()
		delete(t.conns, conn)
		t.mu.Unlock()
		_ = conn.Close()
	}()
	buf := make([]byte, 8192)
	for {
		n, err := conn.Read(buf)
		if n > 0 {
			onData(append([]byte(nil), buf[:n]...))
		}
		if err != nil {
			return
		}
	}
}

func (t *tcpServerTransport) Write(data []byte) error {
	t.mu.Lock()
	conns := make([]net.Conn, 0, len(t.conns))
	for c := range t.conns {
		conns = append(conns, c)
	}
	t.mu.Unlock()

	if len(conns) == 0 {
		return fmt.Errorf("无客户端连接")
	}
	var firstErr error
	for _, c := range conns {
		if err := writeAll(c, data); err != nil && firstErr == nil {
			firstErr = err
		}
	}
	return firstErr
}

func (t *tcpServerTransport) Close() error {
	t.mu.Lock()
	for c := range t.conns {
		_ = c.Close()
	}
	t.conns = make(map[net.Conn]struct{})
	t.mu.Unlock()
	return t.ln.Close()
}
