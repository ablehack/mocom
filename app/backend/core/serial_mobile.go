//go:build android || ios

package core

import "fmt"

type serialTransport struct{}

func openSerial(cfg ConnConfig) (transport, error) {
	return nil, fmt.Errorf("移动端不支持串口")
}

func listSerialPorts() []PortInfo {
	return []PortInfo{}
}

func (t *serialTransport) Start(onData func([]byte), onClose func(string)) {}

func (t *serialTransport) Write(data []byte) error {
	return fmt.Errorf("移动端不支持串口")
}

func (t *serialTransport) Close() error { return nil }
