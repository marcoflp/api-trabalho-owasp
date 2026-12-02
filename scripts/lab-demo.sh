#!/usr/bin/env bash
# Sobe os dois labs lado a lado e roda os mesmos ataques nos dois.
#   vulneravel -> http://localhost:3000   |   seguro -> http://localhost:3001
# Uso: ./scripts/lab-demo.sh up | ataca | down
set -uo pipefail
cd "$(dirname "$0")/.."

up() {
  SECURITY_MODE=vulneravel API_PORT=3000 docker compose -p owasp-vuln up -d --build --wait
  SECURITY_MODE=seguro     API_PORT=3001 docker compose -p owasp-seg  up -d --build --wait
  echo
  echo "no ar:  vulneravel -> http://localhost:3000    seguro -> http://localhost:3001"
}

down() {
  docker compose -p owasp-vuln down
  docker compose -p owasp-seg  down
}

ataca() {
  for alvo in "VULNERAVEL 3000" "SEGURO 3001"; do
    set -- $alvo; nome=$1; porta=$2
    echo
    echo "========================= $nome  (porta $porta) ========================="
    for a in sqli bola bruta jwt; do node scripts/ataca.js "$a" "$porta"; done
  done
}

case "${1:-}" in
  up)    up ;;
  ataca) ataca ;;
  down)  down ;;
  *) echo "uso: $0 up | ataca | down"; exit 1 ;;
esac
