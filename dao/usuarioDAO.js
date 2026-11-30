// dao/usuarioDAO.js — Acesso a dados de Usuários

const db = require("../db");

// Inclui o hash da senha: usado só pelo login, nunca sai do Service
async function buscarPorEmail(email) {
  const { rows } = await db.query("SELECT id, nome, email, role, senha FROM usuarios WHERE email = $1", [email]);
  return rows[0];
}

async function listarTodos() {
  const { rows } = await db.query("SELECT id, nome, email, role FROM usuarios ORDER BY id");
  return rows;
}

module.exports = { buscarPorEmail, listarTodos };
