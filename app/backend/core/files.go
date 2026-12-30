package core

import (
	"fmt"
	"os"
	"strings"

	"github.com/wailsapp/wails/v3/pkg/application"
)

// FileContent is returned by OpenText.
type FileContent struct {
	Path    string `json:"path"`
	Content string `json:"content"`
}

// FileService wraps native open/save dialogs so the frontend can persist logs
// and import/export presets without relying on the webview's `<a download>`.
type FileService struct{}

// SaveText shows a native save dialog and writes content to the chosen path.
// It returns the final path, or an empty string when the user cancels.
func (s *FileService) SaveText(filename, content string) (string, error) {
	app := application.Get()
	if app == nil {
		return "", fmt.Errorf("application not ready")
	}

	ext := "txt"
	if strings.HasSuffix(strings.ToLower(filename), ".json") {
		ext = "json"
	}

	path, err := app.Dialog.SaveFile().
		SetFilename(filename).
		AddFilter(strings.ToUpper(ext)+" files", "*."+ext).
		PromptForSingleSelection()
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil
	}
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		return "", err
	}
	return path, nil
}

// OpenText shows a native open dialog and returns the file content. Path is
// empty when the user cancels.
func (s *FileService) OpenText() (FileContent, error) {
	app := application.Get()
	if app == nil {
		return FileContent{}, fmt.Errorf("application not ready")
	}

	path, err := app.Dialog.OpenFile().
		AddFilter("JSON files", "*.json").
		AddFilter("Text files", "*.txt").
		AddFilter("All files", "*").
		PromptForSingleSelection()
	if err != nil {
		return FileContent{}, err
	}
	if path == "" {
		return FileContent{}, nil
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return FileContent{}, err
	}
	return FileContent{Path: path, Content: string(b)}, nil
}
