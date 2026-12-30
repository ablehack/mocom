package core

import (
	"net"
	"strconv"
)

type udpTransport struct {
	conn  *net.UDPConn
	raddr *net.UDPAddr
}

func openUDP(host string, remotePort, localPort int) (transport, error) {
	raddr, err := net.ResolveUDPAddr("udp", net.JoinHostPort(host, strconv.Itoa(remotePort)))
	if err != nil {
		return nil, err
	}

	var laddr *net.UDPAddr
	if localPort > 0 {
		laddr = &net.UDPAddr{Port: localPort}
	}

	// ListenUDP yields an unconnected socket so we accept reply datagrams from
	// any source address/port. Some devices answer from an ephemeral port that
	// differs from the port we sent to; a DialUDP (connected) socket would
	// silently drop those replies, leaving nothing for the read loop to see.
	conn, err := net.ListenUDP("udp", laddr)
	if err != nil {
		return nil, err
	}
	return &udpTransport{conn: conn, raddr: raddr}, nil
}

func (t *udpTransport) Start(onData func([]byte), onClose func(string)) {
	go func() {
		buf := make([]byte, 65535)
		for {
			n, _, err := t.conn.ReadFromUDP(buf)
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

func (t *udpTransport) Write(data []byte) error {
	_, err := t.conn.WriteToUDP(data, t.raddr)
	return err
}

func (t *udpTransport) Close() error {
	return t.conn.Close()
}

// openUDPMulticast 加入 host 指定的组播组并绑定到 组地址:port，
// 既能接收组内数据，也能向该组发送。
func openUDPMulticast(host string, port int) (transport, error) {
	gaddr, err := net.ResolveUDPAddr("udp", net.JoinHostPort(host, strconv.Itoa(port)))
	if err != nil {
		return nil, err
	}
	conn, err := net.ListenMulticastUDP("udp", nil, gaddr)
	if err != nil {
		return nil, err
	}
	return &udpTransport{conn: conn, raddr: gaddr}, nil
}
