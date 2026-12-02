# API Loja OWASP: laboratório de vulnerabilidades

API de loja (Node + Express + Postgres) com vulnerabilidades **intencionais**, para demonstrar ao vivo o
**OWASP Top 10:2025** e o **OWASP API Security Top 10:2023**. Ela parte da API do Trabalho I (`ws-atividade-apiRestComProblemas`): arquitetura RCS, JWT e bcrypt.

> Só para laboratório. Tudo fica exposto apenas em `127.0.0.1`. Nunca publique esta API.

| Parte | Responsável |
|---|---|
| API base, Docker, OpenAPI e varredura com OWASP ZAP | Marco |
| Demo `sql-injection`: SQL Injection na busca de produtos | Paula |
| Demo `bola`: BOLA nos pedidos | Marjory |
| Demo `auth-fraca`: autenticação fraca no login | Marjory |

## Roteiro da apresentação

Todos os comandos rodam na raiz do projeto. O `--wait` espera a API ficar *healthy* antes de liberar o terminal.

```bash
# sobe os dois lado a lado: vulnerável em :3000, seguro em :3001
./scripts/lab-demo.sh up

# mostra o código do ataque (scripts/ataca.js) e roda um de cada vez.
# o mesmo ataque no vulnerável (padrão :3000) e depois no seguro (:3001):
node scripts/ataca.js sqli        # vulnerável: vaza os 6 produtos
node scripts/ataca.js sqli 3001   # seguro: nada
# idem para os outros: bola | bruta | jwt
node scripts/ataca.js bola ;  node scripts/ataca.js bola 3001
node scripts/ataca.js bruta ; node scripts/ataca.js bruta 3001
node scripts/ataca.js jwt ;   node scripts/ataca.js jwt 3001

# confere todas as proteções do modo seguro de uma vez
API=http://localhost:3001 ./scripts/teste-seguro.sh

# ZAP (derrube o lab antes: zap-scan usa a porta 3000)
./scripts/lab-demo.sh down
./scripts/zap-scan.sh seguro
./scripts/zap-scan.sh vulneravel
xdg-open reports/zap-seguro.html

# acompanhar / derrubar
docker compose -p owasp-vuln logs -f api     # trocar owasp-vuln por owasp-seg p/ o seguro
./scripts/lab-demo.sh down
```

> Depois do `zap-scan.sh seguro`, o login da Alice fica bloqueado (429) por até 1 minuto, porque o ZAP ataca o
> login com o exemplo dela da spec. Espere ou rode `docker compose restart api`.

## Como subir

```bash
docker compose up -d --build                           # modo seguro (padrão)
SECURITY_MODE=vulneravel docker compose up -d --build  # modo vulnerável
docker compose logs -f api                             # acompanha as requisições
```

A API sobe em http://localhost:3000, e a spec OpenAPI fica em http://localhost:3000/openapi.json.
Schema e seed ([db/init.sql](db/init.sql)) rodam sozinhos quando o banco sobe.
No modo seguro a API exige `JWT_SECRET` com 32+ caracteres. O default do compose é previsível (está no repositório); para um segredo real: `JWT_SECRET=$(openssl rand -hex 32) docker compose up -d --build`.
Para fixar modo e segredo sem digitar: `cp .env.example .env` e edite (variável na linha de comando tem prioridade sobre o `.env`).

O banco não é exposto no host. Para abrir um terminal SQL: `docker compose exec db psql -U postgres loja`.

## Derrubar e resetar

```bash
docker compose down           # derruba API e banco (o banco é tmpfs: a próxima subida volta ao seed)
docker compose restart db     # volta o banco ao seed sem derrubar a API
docker compose restart api    # zera o limite de tentativas de login (fica em memória)
```

Trocar o modo com `up -d` recria só o container da API; o banco continua como estava.

## Credenciais de teste

| Usuário | Email | Senha | Role | Pedidos |
|---|---|---|---|---|
| Alice | `alice@loja.test` | `alice123` | user | 1 e 3 |
| Admin | `admin@loja.test` | `admin123` | admin | 2 e 4 |
| Bob | `bob@loja.test` | `123456` (fraca de propósito) | user | 5 e 6 |

## Endpoints

| Método | Rota | Acesso | Versão segura |
|---|---|---|---|
| `POST` | `/auth/login` | público | máx. 5 tentativas por email a cada 1 min (depois responde `429`) |
| `GET` | `/produtos?nome=` | público | query parametrizada (`$1`) |
| `GET` | `/pedidos` | logado | só os pedidos do dono do token |
| `GET` | `/pedidos/{id}` | logado | `404` se o pedido for de outro usuário |
| `GET` | `/admin/usuarios` | admin | `403` para quem não é admin |

O token vai no header `Authorization: Bearer <token>`. As requisições prontas estão em [requests.http](requests.http) (extensão REST Client).

## Modo seguro e vulnerável

A variável `SECURITY_MODE` (`seguro` ou `vulneravel`, lida em [config.js](config.js)) escolhe a implementação.
Todo ponto vulnerável segue o mesmo padrão: **duas funções lado a lado e uma linha que escolhe**.

```js
async function buscarPorNomeSeguro(nome) { /* ... */ }
async function buscarPorNomeVulneravel(nome) { /* ... */ }

module.exports = {
  buscarPorNome: VULNERAVEL ? buscarPorNomeVulneravel : buscarPorNomeSeguro,
};
```

Depois de editar o código, rode `docker compose up -d --build` de novo e confira que o modo seguro continua
protegido com `./scripts/teste-seguro.sh`.

### Onde fica cada molde

| Demo | Slot no código | `requests.http` | Documentação |
|---|---|---|---|
| `sql-injection` (Paula) | `buscarPorNomeVulneravel` em [dao/produtoDAO.js](dao/produtoDAO.js) | seção "DEMO: SQL Injection" | [docs/demos/sql-injection.md](docs/demos/sql-injection.md) |
| `bola` (Marjory) | `buscarPorIdVulneravel` em [services/pedidoService.js](services/pedidoService.js) | seção "DEMO: BOLA" | [docs/demos/bola.md](docs/demos/bola.md) |
| `auth-fraca` (Marjory) | funções `...Vulneravel` em [services/usuarioService.js](services/usuarioService.js) e [middlewares/authMiddleware.js](middlewares/authMiddleware.js) | seção "DEMO: Autenticação fraca" | [docs/demos/auth-fraca.md](docs/demos/auth-fraca.md) |

Além disso, a API base já alterna duas configurações que o ZAP detecta sozinho:

| | Seguro | Vulnerável |
|---|---|---|
| Headers ([app.js](app.js)) | `X-Content-Type-Options`, `X-Frame-Options`, CSP, `Cross-Origin-Resource-Policy`, `Cache-Control: no-store`, sem `X-Powered-By` | padrões do Express (**A02:2025** Security Misconfiguration) |
| Erros ([middlewares/errorHandler.js](middlewares/errorHandler.js)) | mensagem genérica no `500` | mensagem interna + stack trace (**A10:2025** Mishandling of Exceptional Conditions) |

## Demos de ataque

Com os dois no ar (`./scripts/lab-demo.sh up`), cada ataque está em [scripts/ataca.js](scripts/ataca.js) como uma função curta. Rode `node scripts/ataca.js <ataque>` no vulnerável (porta 3000, padrão) e `... <ataque> 3001` no seguro:

| Ataque | Comando | vulnerável (:3000) | seguro (:3001) |
|---|---|---|---|
| SQL Injection (A03) | `node scripts/ataca.js sqli` | `' OR 1=1 --` devolve os 6 produtos | lista vazia |
| BOLA (API1:2023) | `node scripts/ataca.js bola` | Alice lê o pedido do Bob (200) | 404 |
| Força bruta (API2:2023) | `node scripts/ataca.js bruta` | acha a senha `123456` do Bob | 429 a partir da 6ª tentativa |
| JWT fraco (API2:2023) | `node scripts/ataca.js jwt` | descobre `segredo123` e entra no `/admin` com token forjado | 401 |

Os dois são containers separados (`owasp-vuln` e `owasp-seg`), com estado próprio: atacar um não afeta o outro, então não precisa reiniciar nada entre as demos.

Os trechos que mudam entre os modos e as limitações conhecidas estão em [docs/demos/bola.md](docs/demos/bola.md) e [docs/demos/auth-fraca.md](docs/demos/auth-fraca.md).

Versões: Node 22 (imagem Docker), Express 5.3.0, jsonwebtoken 9.0.3.

## Varredura com OWASP ZAP

```bash
./scripts/zap-scan.sh seguro
./scripts/zap-scan.sh vulneravel
```

O script ([scripts/zap-scan.sh](scripts/zap-scan.sh)):

1. sobe a API no modo pedido;
2. faz login como admin e pega o JWT;
3. roda `zaproxy/zap-stable` com `zap-api-scan.py` na rede do compose, contra `http://api:3000/openapi.json`, com `ZAP_AUTH_HEADER_VALUE="Bearer <token>"` (o ZAP lê essa variável e injeta o header em todas as requisições, com o mesmo efeito de uma regra de Replacer, então o scan alcança as rotas protegidas);
4. salva `reports/zap-<modo>.html` (e `.json`).

Abra o HTML no navegador para comparar os dois modos. Para ver o tráfego do ataque ao vivo: `docker compose logs -f api`.
