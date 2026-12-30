package core

import (
	"fmt"

	"github.com/wailsapp/wails/v3/pkg/application"
)

// ClipboardService wraps the native clipboard so the frontend can implement
// cross-platform copy/paste shortcuts (Cmd/Ctrl + C/V/X).
type ClipboardService struct{}

// ReadText returns the current text content of the system clipboard.
func (s *ClipboardService) ReadText() (string, error) {
	app := application.Get()
	if app == nil {
		return "", fmt.Errorf("application not ready")
	}
	text, ok := app.Clipboard.Text()
	if !ok {
		return "", fmt.Errorf("读取剪贴板失败")
	}
	return text, nil
}

// WriteText replaces the system clipboard's text content.
func (s *ClipboardService) WriteText(text string) error {
	app := application.Get()
	if app == nil {
		return fmt.Errorf("application not ready")
	}
	app.Clipboard.SetText(text)
	return nil
}
