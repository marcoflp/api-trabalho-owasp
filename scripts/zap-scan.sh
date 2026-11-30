#!/usr/bin/env bash
# Varredura AUTENTICADA da API com o OWASP ZAP (zap-api-scan.py + spec OpenAPI).
#
# Uso:  ./scripts/zap-scan.sh [seguro|vulneravel]      (padrão: seguro)
# Saída: reports/zap-<modo>.html  (e .json, para comparar os modos)
set -euo pipefail
cd "$(dirname "$0")/.."

MODO="${1:-seguro}"
API_LOCAL="http://localhost:3000" # onde o script faz login (porta publicada no host)
API_REDE="http://api:3000"        # onde o ZAP enxerga a API (rede do compose)
REDE="owasp-lab_default"
EMAIL="admin@loja.test"           # admin alcança todos os endpoints, inclusive /admin
SENHA="admin123"

echo "==> Subindo a API em modo '$MODO'"
SECURITY_MODE="$MODO" docker compose up -d --build --wait

echo "==> Login como $EMAIL"
TOKEN=$(curl -sf "$API_LOCAL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"senha\":\"$SENHA\"}" |
  sed -E 's/.*"token":"([^"]+)".*/\1/')

# O ZAP roda como o usuário "zap" dentro do container e precisa escrever aqui
mkdir -p reports && chmod a+w reports

echo "==> Rodando o ZAP contra $API_REDE/openapi.json (leva alguns minutos)"
# ZAP_AUTH_HEADER_VALUE: o próprio ZAP lê esta variável e injeta "Authorization: Bearer <token>"
# em TODAS as requisições (mesmo efeito de uma regra de Replacer, sem precisar configurá-la)
STATUS=0
docker run --rm --network "$REDE" \
  -v "$PWD/reports:/zap/wrk:rw" \
  -e ZAP_AUTH_HEADER_VALUE="Bearer $TOKEN" \
  zaproxy/zap-stable \
  zap-api-scan.py -t "$API_REDE/openapi.json" -f openapi \
  -r "zap-$MODO.html" -J "zap-$MODO.json" ||
  STATUS=$?

# zap-api-scan.py: 0 = sem alertas, 1 = FAIL, 2 = WARN. Acima disso é erro de execução.
if [ "$STATUS" -gt 2 ]; then
  echo "!! O ZAP falhou (código $STATUS)" >&2
  exit "$STATUS"
fi

echo "==> Relatório: reports/zap-$MODO.html"
