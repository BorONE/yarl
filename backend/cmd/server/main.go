package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"net"
	"os"
	"os/signal"

	"yarl/internal/api"
	"yarl/internal/app"
	"yarl/internal/graph"
	_ "yarl/internal/job/register"
)

var port = flag.Int("port", 9000, "Port for runner to listen to")
var recoverPort = flag.Int("recover-port", 0, "")

func main() {
	flag.Func("root", "Set yarl root", func(root string) error { app.Yarl = app.NewApp(root); return nil })
	flag.Parse()

	app.Yarl.Init()

	address := fmt.Sprintf(":%v", *port)
	lis, err := net.Listen("tcp", address)
	if err != nil {
		log.Fatalf("failed to listen: %v", err)
	}

	initGraphConfig, initGraphState := &graph.Config{}, map[graph.NodeId]*graph.NodeState{}
	if *recoverPort != 0 {
		log.Printf("collecting previous state...")
		var err error
		initGraphConfig, initGraphState, err = api.CollectState(context.Background(), *port)
		if err != nil {
			log.Fatalf("failed to listen: %v", err)
		}
		log.Printf("previous state collected")
		if port == recoverPort {
			log.Printf("recover port and port are the same")
			log.Printf("kill service listening to port, then ^C to continue...")
			waitSigInt()
		}

	}
	server := api.NewServer(initGraphConfig, initGraphState)

	go func() {
		waitSigInt()
		log.Printf("got sigint, shutting down...")
		go server.GracefulStop()
		waitSigInt()
		log.Printf("got sigint again, stopping...")
		server.Stop()
	}()

	log.Printf("server listening at %v", lis.Addr())
	if err := server.Serve(lis); err != nil {
		log.Fatalf("failed to serve: %v", err)
	}
}

func waitSigInt() {
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt)
	<-c
}
