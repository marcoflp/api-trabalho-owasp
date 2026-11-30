// middlewares/authMiddleware.js — Autenticação (JWT) e autorização por papel

const jwt = require("jsonwebtoken");
const { VULNERAVEL } = require("../config");

const SEGREDO_FRACO = "segredo123";

if (!VULNERAVEL && (process.env.JWT_SECRET ?? "").length < 32) {
  throw new Error("JWT_SECRET ausente ou com menos de 32 caracteres. Use: JWT_SECRET=$(openssl rand -hex 32)");
}

// =============================================
// SEGURO - API2:2023: segredo do ambiente e algoritmo fixo (rejeita "alg": "none")
// =============================================
function verificarTokenSeguro(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
}

// =============================================
// VULNERÁVEL - API2:2023 Broken Authentication
// Segredo fraco fixo: quem o descobrir assina tokens com qualquer role.
// =============================================
function verificarTokenVulneravel(token) {
  return jwt.verify(token, SEGREDO_FRACO);
}

const verificarToken = VULNERAVEL ? verificarTokenVulneravel : verificarTokenSeguro;

// Exige "Authorization: Bearer <token>" válido e coloca { id, role } em req.user
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ sucesso: false, mensagem: "Token não fornecido" });
  }

  try {
    req.user = verificarToken(token);
    return next();
  } catch (erro) {
    return res.status(401).json({ sucesso: false, mensagem: "Token inválido ou expirado" });
  }
}

// Usar depois de `autenticar`: só deixa passar quem tem role "admin"
function exigirAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ sucesso: false, mensagem: "Acesso restrito a administradores" });
  }
  return next();
}

module.exports = { autenticar, exigirAdmin, SEGREDO_FRACO };
