# Demo: Autenticação fraca no login

> **Responsável:** Marjory · **Categoria:** API2:2023 Broken Authentication · A07:2025 Authentication Failures · **Slot no código:** `services/usuarioService.js` e `middlewares/authMiddleware.js`

## Explicação

1. **Força bruta:** sem limite de tentativas, uma lista de senhas comuns acha a senha do Bob (`123456`).
2. **JWT fraco:** o token é assinado com `segredo123` e não expira. A partir de um token legítimo, o segredo
   é descoberto offline e usado para forjar um token com `role: "admin"`.

## Código vulnerável

```js
// usuarioService.js
loginVulneravel:       return verificarCredenciais(email, senha);           // sem limite
emitirTokenVulneravel: jwt.sign({ id, role }, "segredo123");                // sem expiresIn
// authMiddleware.js
verificarTokenVulneravel: jwt.verify(token, "segredo123");
```

## Código corrigido

```js
// usuarioService.js
loginSeguro:       if (excedeuLimite(email)) throw erroHttp(429, ...);      // 5 tentativas/min por email
emitirTokenSeguro: jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
// authMiddleware.js
verificarTokenSeguro: jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
// a API não sobe se JWT_SECRET tiver menos de 32 caracteres
```

## Passo a passo da exploração

```bash
./scripts/forca-bruta.sh
node scripts/jwt-forja.js
```

| Script | vulneravel | seguro |
|---|---|---|
| `forca-bruta.sh` | acerta `123456` na 7ª tentativa | `429` a partir da 6ª |
| `jwt-forja.js` | descobre `segredo123` e acessa `/admin/usuarios` (200) | token forjado recusado (401) |

## Limitações conhecidas

- O limite de tentativas é por email, então não impede *password spraying* (uma senha testada em várias contas).
- O `exigirAdmin` confia na claim `role` do token, sem consultar o banco.

## Boas práticas

- Limitar tentativas por conta e por IP; usar MFA.
- Usar um segredo JWT aleatório e longo, vindo do ambiente; usar `expiresIn` curto; fixar `algorithms`.

## Referências

- [OWASP API2:2023](https://owasp.org/API-Security/editions/2023/en/0xa2-broken-authentication/)
- [OWASP JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
