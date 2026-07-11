package api

import (
	"sync"
	"yarl/internal/graph"

	grpc "google.golang.org/grpc"
)

func NewServer(config *graph.Config, state map[graph.NodeId]*graph.NodeState) *grpc.Server {
	server := grpc.NewServer()
	holder, mutex := &GraphHolder{}, &sync.Mutex{}
	graph.EndGuard = mutex
	RegisterGraphServer(server, ImplementedGraphServer{graph: holder, mutex: mutex})
	RegisterNodeServer(server, ImplementedNodeServer{graph: holder, mutex: mutex})
	holder.Recover(config, state)
	return server
}
