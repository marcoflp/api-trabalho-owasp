# Roteiro de testes

Passo a passo para validar o trabalho antes da apresentação. Marque cada item quando ele der o resultado esperado.

## 0. Pré-requisitos

- [ ] Docker e Docker Compose instalados (`docker compose version`)
- [ ] Node 18+ no host, para o `jwt-forja.js` (`node -v`)
- [ ] `curl` e um terminal Bash. No Windows, use WSL ou Git Bash.
- [ ] Na raiz do repositório: `git pull`

## 1. Modo seguro

```bash
docker compose down
docker compose up -d --build --wait
```

| # | Teste | Comando | Esperado |
|---|---|---|---|
| 1.1 | API no ar | `curl -s localhost:3000/openapi.json \| head -c 50` | JSON da spec |
| 1.2 | Proteções gerais | `./scripts/teste-seguro.sh` | 8 linhas `ok`, nenhuma `FALHA` |
| 1.3 | SQL Injection | `curl -s "localhost:3000/produtos?nome=%27%20OR%201%3D1%20--%20"` | `[]` |
| 1.4 | BOLA | `./scripts/demo-bola.sh` | `/pedidos/1` → 200, `/pedidos/5` → **404** |
| 1.5 | JWT forjado | `node scripts/jwt-forja.js` | token com `exp`, "Segredo não encontrado", `/admin/usuarios` → **401** |
| 1.6 | Força bruta | `./scripts/forca-bruta.sh` | 5 × 401, depois **429**, "Senha não encontrada" |

> Rode o 1.6 por último: ele bloqueia o `bob@loja.test` por 1 minuto.

## 2. Segredo JWT fraco é recusado (modo seguro)

```bash
JWT_SECRET=curto docker compose up -d --build --wait
docker compose logs api | grep JWT_SECRET
```

- [ ] O `up` falha, e o log mostra `JWT_SECRET ausente ou com menos de 32 caracteres`.
- [ ] Volte ao normal: `docker compose up -d --build --wait`

## 3. Modo vulnerável

```bash
SECURITY_MODE=vulneravel docker compose up -d --build --wait
```

| # | Teste | Comando | Esperado |
|---|---|---|---|
| 3.1 | Modo ativo | `docker compose logs api \| grep modo` | `modo: VULNERAVEL` |
| 3.2 | SQL Injection | `curl -s "localhost:3000/produtos?nome=%27%20OR%201%3D1%20--%20"` | os **6** produtos |
| 3.3 | Erro vazado (A10) | `curl -s "localhost:3000/produtos?nome=%27"` | 500 com `mensagem` do Postgres e `stack` |
| 3.4 | BOLA | `./scripts/demo-bola.sh` | `/pedidos/5` → **200** com o pedido do Bob |
| 3.5 | Força bruta | `./scripts/forca-bruta.sh` | "Senha encontrada: 123456" na 7ª tentativa |
| 3.6 | JWT forjado | `node scripts/jwt-forja.js` | token "(sem exp)", "Segredo descoberto: segredo123", `/admin/usuarios` → **200** |
| 3.7 | Headers (A02) | `curl -sI localhost:3000/produtos \| grep -i x-powered-by` | `X-Powered-By: Express` |

> Neste modo, o `teste-seguro.sh` **deve falhar**: isso confirma que as vulnerabilidades estão ativas.

## 4. Requisições manuais (opcional)

No VS Code, com a extensão REST Client, abra [requests.http](../requests.http).

- [ ] Rode primeiro os logins da Alice e do Admin.
- [ ] Rode as seções de SQL Injection, BOLA e Autenticação fraca nos dois modos e compare com as tabelas acima.

## 5. Varredura com OWASP ZAP

Cada execução leva alguns minutos e sobe a API no modo indicado.

```bash
./scripts/zap-scan.sh seguro
./scripts/zap-scan.sh vulneravel
```

- [ ] `reports/zap-seguro.html` e `reports/zap-vulneravel.html` foram gerados.
- [ ] O relatório vulnerável traz mais alertas que o seguro (SQL Injection, X-Powered-By, headers ausentes, erros vazados).
- [ ] Salve os HTMLs ou capturas de tela para a apresentação (a pasta `reports/` não vai para o Git).

## 6. Encerrar

```bash
docker compose down
```

## Checklist final da entrega

- [ ] Seções 1, 2 e 3 sem divergências
- [ ] Relatórios do ZAP gerados nos dois modos
- [ ] `docs/demos/sql-injection.md`, `bola.md` e `auth-fraca.md` completos
- [ ] README atualizado e sem TODO pendente
- [ ] Tudo commitado e enviado (`git status` limpo, `git push`)

# Roteiro de testes

Passo a passo para validar o trabalho antes da apresentação. Marque cada item quando ele der o resultado esperado.

## 0. Pré-requisitos

- [ ] Docker e Docker Compose instalados (`docker compose version`)
- [ ] Node 18+ no host, para o `jwt-forja.js` (`node -v`)
- [ ] `curl` e um terminal Bash. No Windows, use WSL ou Git Bash.
- [ ] Na raiz do repositório: `git pull`

## 1. Modo seguro

```bash
docker compose down
docker compose up -d --build --wait
```

| # | Teste | Comando | Esperado |
|---|---|---|---|
| 1.1 | API no ar | `curl -s localhost:3000/openapi.json \| head -c 50` | JSON da spec |
| 1.2 | Proteções gerais | `./scripts/teste-seguro.sh` | 8 linhas `ok`, nenhuma `FALHA` |
| 1.3 | SQL Injection | `curl -s "localhost:3000/produtos?nome=%27%20OR%201%3D1%20--%20"` | `[]` |
| 1.4 | BOLA | `./scripts/demo-bola.sh` | `/pedidos/1` → 200, `/pedidos/5` → **404** |
| 1.5 | JWT forjado | `node scripts/jwt-forja.js` | token com `exp`, "Segredo não encontrado", `/admin/usuarios` → **401** |
| 1.6 | Força bruta | `./scripts/forca-bruta.sh` | 5 × 401, depois **429**, "Senha não encontrada" |

> Rode o 1.6 por último: ele bloqueia o `bob@loja.test` por 1 minuto.

## 2. Segredo JWT fraco é recusado (modo seguro)

```bash
JWT_SECRET=curto docker compose up -d --build --wait
docker compose logs api | grep JWT_SECRET
```

- [ ] O `up` falha, e o log mostra `JWT_SECRET ausente ou com menos de 32 caracteres`.
- [ ] Volte ao normal: `docker compose up -d --build --wait`

## 3. Modo vulnerável

```bash
SECURITY_MODE=vulneravel docker compose up -d --build --wait
```

| # | Teste | Comando | Esperado |
|---|---|---|---|
| 3.1 | Modo ativo | `docker compose logs api \| grep modo` | `modo: VULNERAVEL` |
| 3.2 | SQL Injection | `curl -s "localhost:3000/produtos?nome=%27%20OR%201%3D1%20--%20"` | os **6** produtos |
| 3.3 | Erro vazado (A10) | `curl -s "localhost:3000/produtos?nome=%27"` | 500 com `mensagem` do Postgres e `stack` |
| 3.4 | BOLA | `./scripts/demo-bola.sh` | `/pedidos/5` → **200** com o pedido do Bob |
| 3.5 | Força bruta | `./scripts/forca-bruta.sh` | "Senha encontrada: 123456" na 7ª tentativa |
| 3.6 | JWT forjado | `node scripts/jwt-forja.js` | token "(sem exp)", "Segredo descoberto: segredo123", `/admin/usuarios` → **200** |
| 3.7 | Headers (A02) | `curl -sI localhost:3000/produtos \| grep -i x-powered-by` | `X-Powered-By: Express` |

> Neste modo, o `teste-seguro.sh` **deve falhar**: isso confirma que as vulnerabilidades estão ativas.

## 4. Requisições manuais (opcional)

No VS Code, com a extensão REST Client, abra [requests.http](../requests.http).

- [ ] Rode primeiro os logins da Alice e do Admin.
- [ ] Rode as seções de SQL Injection, BOLA e Autenticação fraca nos dois modos e compare com as tabelas acima.

## 5. Varredura com OWASP ZAP

Cada execução leva alguns minutos e sobe a API no modo indicado.

```bash
./scripts/zap-scan.sh seguro
./scripts/zap-scan.sh vulneravel
```

- [ ] `reports/zap-seguro.html` e `reports/zap-vulneravel.html` foram gerados.
- [ ] O relatório vulnerável traz mais alertas que o seguro (SQL Injection, X-Powered-By, headers ausentes, erros vazados).
- [ ] Salve os HTMLs ou capturas de tela para a apresentação (a pasta `reports/` não vai para o Git).

## 6. Encerrar

```bash
docker compose down
```

## Checklist final da entrega

- [ ] Seções 1, 2 e 3 sem divergências
- [ ] Relatórios do ZAP gerados nos dois modos
- [ ] `docs/demos/sql-injection.md`, `bola.md` e `auth-fraca.md` completos
- [ ] README atualizado e sem TODO pendente
- [ ] Tudo commitado e enviado (`git status` limpo, `git push`)