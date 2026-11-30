# Demo: BOLA nos pedidos

> **Responsável:** Colega B · **Categoria:** API1:2023 Broken Object Level Authorization · **Slot no código:** `services/pedidoService.js → buscarPorIdVulneravel`

## Explicação

A rota `GET /pedidos/{id}` exige login, mas no modo vulnerável não confere se o pedido é do usuário logado.
Trocando o id na URL, a Alice lê o pedido do Bob.

## Código vulnerável

```js
// services/pedidoService.js — busca só pelo id
const pedido = await pedidoDAO.buscarPorId(id); // WHERE p.id = $1
```

## Código corrigido

```js
// services/pedidoService.js — filtra também pelo dono do token
const pedido = await pedidoDAO.buscarPorIdDoUsuario(id, usuarioLogado.id); // WHERE p.id = $1 AND p.usuario_id = $2
```

O pedido de outro usuário responde `404`, igual a um id inexistente, para não revelar que ele existe.

## Passo a passo da exploração

```bash
./scripts/demo-bola.sh
```

| Requisição (token da Alice) | vulneravel | seguro |
|---|---|---|
| `GET /pedidos/1` (dela) | 200 | 200 |
| `GET /pedidos/5` (do Bob) | **200** com os dados do Bob | 404 |

## Boas práticas

- Conferir o dono em toda rota que recebe um id.
- Pegar o id do usuário do token, nunca da requisição.

## Referências

- [OWASP API1:2023](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
