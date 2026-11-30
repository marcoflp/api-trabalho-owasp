// controllers/usuarioController.js — Login e listagem de usuários (admin)

const usuarioService = require("../services/usuarioService");

async function login(req, res) {
  const { email, senha } = req.body ?? {};

  if (typeof email !== "string" || typeof senha !== "string") {
    return res.status(400).json({ sucesso: false, mensagem: "Email e senha são obrigatórios" });
  }

  const resultado = await usuarioService.login(email, senha);

  if (!resultado) {
    return res.status(401).json({ sucesso: false, mensagem: "Credenciais inválidas" });
  }

  return res.status(200).json(resultado);
}

async function listar(req, res) {
  return res.status(200).json(await usuarioService.listarTodos());
}

module.exports = { login, listar };
