package app

import (
	"log"
	"os"
	"path"
)

type App struct {
	Root  string
	Nodes string
}

var Yarl = NewApp(".yarl")

func NewApp(root string) App {
	println("newapp ", root)
	return App{
		Root:  root,
		Nodes: path.Join(root, "nodes"),
	}
}

func (app *App) Init() {
	println(app.Nodes)
	err := os.MkdirAll(app.Nodes, 0777)
	if err != nil {
		log.Panicln("failed to init app:", err)
	}
	log.Printf("%s is created\n", app.Nodes)
}
