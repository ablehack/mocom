package core

import (
	"context"
	"fmt"
	"strings"

	"github.com/coder/websocket"
)

type websocketTransport struct {
	conn *websocket.Conn
}

func openWebsocket(url string) (transport, error) {
	if strings.TrimSpace(url) == "" {
		return nil, fmt.Errorf("WebSocket 地址为空")
	}
	ctx, cancel := context.WithTimeout(context.Background(), dialTimeout)
	defer cancel()

	conn, _, err := websocket.Dial(ctx, url, nil)
	if err != nil {
		return nil, err
	}
	return &websocketTransport{conn: conn}, nil
}

func (t *websocketTransport) Start(onData func([]byte), onClose func(string)) {
	go func() {
		ctx := context.Background()
		for {
			_, data, err := t.conn.Read(ctx)
			if err != nil {
				onClose(err.Error())
				return
			}
			if len(data) > 0 {
				onData(append([]byte(nil), data...))
			}
		}
	}()
}

func (t *websocketTransport) Write(data []byte) error {
	ctx, cancel := context.WithTimeout(context.Background(), writeTimeout)
	defer cancel()
	return t.conn.Write(ctx, websocket.MessageBinary, data)
}

func (t *websocketTransport) Close() error {
	return t.conn.Close(websocket.StatusNormalClosure, "")
}
