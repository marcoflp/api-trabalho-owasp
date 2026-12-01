# Demo: SQL Injection na busca de produtos

> **Responsável:** Colega A · **Categoria:** A05:2025 Injection · **Slot no código:** `dao/produtoDAO.js → buscarPorNomeVulneravel`

## Explicação

SQL Injection (OWASP Top 10:2025 A05 — Injection) ocorre quando dados controlados pelo
cliente são incorporados ao texto de uma consulta SQL. O banco passa a interpretar parte
do dado como sintaxe SQL. Nesta API, `GET /produtos?nome=...` é público e a busca usa
`ILIKE`; no modo vulnerável, uma entrada construída pode tornar a condição do `WHERE`
verdadeira para todas as linhas.

Isso pode expor, alterar ou apagar dados conforme a consulta e as permissões da conta do
banco. Esta demonstração é somente de leitura: use exclusivamente a API local do grupo.

## Código vulnerável

Em `dao/produtoDAO.js`, o modo vulnerável interpola a entrada diretamente:

```js
const { rows } = await db.query(
  `SELECT id, nome, preco FROM produtos WHERE nome ILIKE '%${nome}%' ORDER BY id`
);
```

Com `nome=' OR 1=1 -- `, a consulta resultante começa assim:

```sql
SELECT id, nome, preco FROM produtos
WHERE nome ILIKE '%' OR 1=1 -- %' ORDER BY id
```

`OR 1=1` torna o filtro verdadeiro; `--` comenta o restante da linha. A API responde
com todos os produtos do seed, embora a busca não corresponda a nenhum nome específico.

## Código corrigido

O modo seguro envia o valor separadamente como parâmetro `$1`:

```js
const { rows } = await db.query(
  "SELECT id, nome, preco FROM produtos WHERE nome ILIKE $1 ORDER BY id",
  [`%${nome}%`]
);
```

O PostgreSQL trata o conteúdo como dado, nunca como parte da estrutura SQL. O payload é
procurado literalmente e não corresponde a nenhum produto, retornando `[]`.

## Passo a passo da exploração e teste local

Pré-requisito: Docker Compose instalado. Na raiz do repositório, inicie o modo seguro:

```bash
docker compose up --build
```

Em outro terminal, compare a consulta normal e o payload. No PowerShell:

```powershell
Invoke-RestMethod 'http://localhost:3000/produtos?nome=caneca'
Invoke-RestMethod 'http://localhost:3000/produtos?nome=%27%20OR%201%3D1%20--%20'
```

No modo seguro, a busca normal retorna as canecas e o payload retorna `[]`. Pare o
serviço (Ctrl+C) e suba a demonstração vulnerável:

```bash
docker compose down
```

```powershell
$env:SECURITY_MODE='vulneravel'; docker compose up --build
```

Repita a chamada do payload. Agora ela retorna todos os produtos (seis linhas do seed).
Para voltar ao padrão seguro, pare e suba com `docker compose up --build` após remover a
variável da sessão (`Remove-Item Env:SECURITY_MODE` no PowerShell). O banco da API está
limitado a `SELECT`, e o Postgres fica apenas na rede interna do Compose.

Também é possível usar os exemplos `DEMO: SQL Injection` em [requests.http](../../requests.http)
com a extensão REST Client. Para uma checagem das proteções do modo seguro, com a API
segura em execução, rode `./scripts/teste-seguro.sh` em Bash/WSL.

## Boas práticas

- Use consultas parametrizadas (`$1`, `$2`, etc.) ou a API de parâmetros do ORM.
- Não construa SQL com concatenação ou template strings usando dados recebidos do cliente.
- Valide formato e tamanho como defesa adicional; validação não substitui parametrização.
- Aplique menor privilégio à conta da aplicação. Neste laboratório, ela só tem `SELECT`.
- Evite devolver mensagens internas do banco ao cliente e registre erros no servidor.

## Referências

- [OWASP Top 10:2025 — A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)
- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
