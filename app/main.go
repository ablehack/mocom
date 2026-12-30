package main

import (
	"embed"
	"log"

	"mocom/backend/core"

	"github.com/wailsapp/wails/v3/pkg/application"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	transportService := core.NewTransportService()
	fileService := &core.FileService{}
	clipboardService := &core.ClipboardService{}

	app := application.New(application.Options{
		Name:        "mocom",
		Description: "串口 / WebSocket / TCP / UDP 调试工具",
		Services: []application.Service{
			application.NewService(transportService),
			application.NewService(fileService),
			application.NewService(clipboardService),
		},
		Assets: application.AssetOptions{
			Handler: application.AssetFileServerFS(assets),
		},
		Mac: application.MacOptions{
			ApplicationShouldTerminateAfterLastWindowClosed: true,
		},
	})

	app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:            "mocom",
		Width:            1280,
		Height:           800,
		MinWidth:         900,
		MinHeight:        560,
		BackgroundColour: application.NewRGB(246, 246, 246),
		URL:              "/",
	})

	if err := app.Run(); err != nil {
		log.Fatal(err)
	}
}
