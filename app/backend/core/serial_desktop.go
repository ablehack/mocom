//go:build (darwin || linux || windows) && !android && !ios

package core

import (
	"fmt"

	"go.bug.st/serial"
)

type serialTransport struct {
	port serial.Port
}

func openSerial(cfg ConnConfig) (transport, error) {
	if cfg.Port == "" {
		return nil, fmt.Errorf("请选择串口")
	}
	mode := &serial.Mode{
		BaudRate: cfg.BaudRate,
		DataBits: cfg.DataBits,
		Parity:   serialParity(cfg.Parity),
		StopBits: serialStopBits(cfg.StopBits),
	}
	p, err := serial.Open(cfg.Port, mode)
	if err != nil {
		return nil, err
	}
	return &serialTransport{port: p}, nil
}

// listSerialPorts enumerates the system serial devices.
func listSerialPorts() []PortInfo {
	names, err := serial.GetPortsList()
	if err != nil {
		return []PortInfo{}
	}
	out := make([]PortInfo, 0, len(names))
	for _, n := range names {
		out = append(out, PortInfo{Name: n, Path: n})
	}
	return out
}

func (t *serialTransport) Start(onData func([]byte), onClose func(string)) {
	go func() {
		buf := make([]byte, 4096)
		for {
			n, err := t.port.Read(buf)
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

func (t *serialTransport) Write(data []byte) error {
	return writeAll(t.port, data)
}

func (t *serialTransport) Close() error {
	return t.port.Close()
}

func serialParity(p string) serial.Parity {
	switch p {
	case "odd":
		return serial.OddParity
	case "even":
		return serial.EvenParity
	case "mark":
		return serial.MarkParity
	case "space":
		return serial.SpaceParity
	default:
		return serial.NoParity
	}
}

func serialStopBits(sb float64) serial.StopBits {
	if sb >= 2 {
		return serial.TwoStopBits
	}
	if sb >= 1.5 {
		return serial.OnePointFiveStopBits
	}
	return serial.OneStopBit
}
