#!/usr/bin/env bash
# Confere as proteções do modo SEGURO. Uso: ./scripts/teste-seguro.sh (com a API no ar em modo seguro)
set -uo pipefail
API="${API:-http://localhost:3000}"
FALHAS=0

confere() { # confere <descrição> <status esperado> <curl args...>
  local status
  status=$(curl -s -o /dev/null -w '%{http_code}' "${@:3}")
  if [ "$status" = "$2" ]; then echo "ok    $1 ($status)"; else echo "FALHA $1: esperado $2, veio $status"; FALHAS=1; fi
}

login() { curl -s "$API/auth/login" -H "Content-Type: application/json" -d "{\"email\":\"$1\",\"senha\":\"$2\"}" | sed -E 's/.*"token":"([^"]+)".*/\1/'; }
ALICE=$(login alice@loja.test alice123)
ADMIN=$(login admin@loja.test admin123)

confere "SQLi não retorna produtos"      200 "$API/produtos?nome=%27%20OR%20%271%27%3D%271"
[ "$(curl -s "$API/produtos?nome=%27%20OR%20%271%27%3D%271")" = "[]" ] || { echo "FALHA SQLi retornou dados"; FALHAS=1; }
confere "NUL na busca é 400, não 500"    400 "$API/produtos?nome=%00"
confere "pedidos sem token"              401 "$API/pedidos"
confere "Alice vê o próprio pedido"      200 "$API/pedidos/1" -H "Authorization: Bearer $ALICE"
confere "BOLA: Alice no pedido do admin" 404 "$API/pedidos/2" -H "Authorization: Bearer $ALICE"
confere "Alice na área de admin"         403 "$API/admin/usuarios" -H "Authorization: Bearer $ALICE"
confere "admin na área de admin"         200 "$API/admin/usuarios" -H "Authorization: Bearer $ADMIN"

# Email descartável, para não bloquear a Alice nem o admin
for _ in 1 2 3 4 5; do curl -s -o /dev/null "$API/auth/login" -H "Content-Type: application/json" -d '{"email":"forca-bruta@loja.test","senha":"x"}'; done
confere "6ª tentativa de login bloqueada" 429 "$API/auth/login" -H "Content-Type: application/json" -d '{"email":"forca-bruta@loja.test","senha":"x"}'

exit $FALHAS
