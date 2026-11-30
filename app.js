// app.js — Ponto de entrada: middlewares globais, rotas e inicialização

const express = require("express");
const path = require("path");
const { MODO, VULNERAVEL } = require("./config");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Log de cada requisição (útil na demo: `docker compose logs -f api` mostra o tráfego do ZAP)
app.use((req, res, next) => {
  res.on("finish", () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
  next();
});

// =============================================
// Headers de segurança
// VULNERÁVEL — A02:2025 Security Misconfiguration: ficam os padrões do Express
// (X-Powered-By exposto e nenhum header de proteção).
// =============================================
if (!VULNERAVEL) {
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Cache-Control": "no-store",
    });
    next();
  });
}

app.use(express.json());

// =============================================
// Rotas
// =============================================
app.get("/openapi.json", (req, res) => res.sendFile(path.join(__dirname, "openapi.json")));
app.use("/auth", require("./routes/authRoutes"));
app.use("/produtos", require("./routes/produtoRoutes"));
app.use("/pedidos", require("./routes/pedidoRoutes"));
app.use("/admin", require("./routes/adminRoutes"));

app.use((req, res) => res.status(404).json({ sucesso: false, mensagem: "Rota não encontrada" }));
app.use(errorHandler);

const PORTA = 3000;
app.listen(PORTA, () => console.log(`API da loja em http://localhost:${PORTA} | modo: ${MODO.toUpperCase()}`));
