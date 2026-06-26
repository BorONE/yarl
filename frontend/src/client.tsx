import { createClient } from "@connectrpc/connect";
import { createGrpcWebTransport } from "@connectrpc/connect-web";

import * as api from './gen/internal/api/api_pb'

const transport = createGrpcWebTransport({
  baseUrl: document.location.origin,
});

console.log('client init', document.location.origin)

export const graph = createClient(api.Graph, transport)
export const node = createClient(api.Node, transport)
