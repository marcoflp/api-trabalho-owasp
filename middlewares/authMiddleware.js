// middlewares/authMiddleware.js — Autenticação (JWT) e autorização por papel

const jwt = require("jsonwebtoken");

// Exige "Authorization: Bearer <token>" válido e coloca { id, role } em req.user
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ sucesso: false, mensagem: "Token não fornecido" });
  }

  try {
    // Algoritmo fixo: rejeita tokens forjados com "alg": "none"
    req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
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

module.exports = { autenticar, exigirAdmin };
