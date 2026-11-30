// services/usuarioService.js — Login (bcrypt + JWT) e listagem de usuários

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const usuarioDAO = require("../dao/usuarioDAO");
const { VULNERAVEL } = require("../config");
const { erroHttp } = require("../middlewares/errorHandler");
const { SEGREDO_FRACO } = require("../middlewares/authMiddleware");

const MAX_TENTATIVAS = 5;
const JANELA_MS = 60 * 1000; // 1 minuto (curto de propósito, para caber na demo)

// Tentativas de login por email. Em memória: zera no restart e não é compartilhado
// entre instâncias (em produção: Redis ou uma tabela no banco).
const tentativasPorEmail = new Map(); // email -> { quantidade, desde }

// Devolve uma cópia sem o hash da senha
function semSenha(usuario) {
  const { senha, ...resto } = usuario;
  return resto;
}

// Confere email + senha e emite o JWT.
// Email inexistente e senha errada devolvem o mesmo `null` (não revela quais emails existem).
async function verificarCredenciais(email, senha) {
  const usuario = await usuarioDAO.buscarPorEmail(email);

  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
    return null;
  }

  return { token: emitirToken(usuario), usuario: semSenha(usuario) };
}

// =============================================
// SEGURO - API2:2023: segredo forte do ambiente e expiração (JWT_EXPIRES_IN)
// =============================================
function emitirTokenSeguro(usuario) {
  return jwt.sign({ id: usuario.id, role: usuario.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
}

// =============================================
// VULNERÁVEL - API2:2023 Broken Authentication
// Segredo fraco fixo e sem expiresIn: o token nunca expira.
// =============================================
function emitirTokenVulneravel(usuario) {
  return jwt.sign({ id: usuario.id, role: usuario.role }, SEGREDO_FRACO);
}

const emitirToken = VULNERAVEL ? emitirTokenVulneravel : emitirTokenSeguro;

// Conta a tentativa ANTES de checar a senha (síncrono): requisições em paralelo
// não conseguem passar todas antes de o contador subir.
function excedeuLimite(email) {
  const agora = Date.now();
  const registro = tentativasPorEmail.get(email);

  if (!registro || agora - registro.desde > JANELA_MS) {
    tentativasPorEmail.set(email, { quantidade: 1, desde: agora });
    return false;
  }

  registro.quantidade += 1;
  return registro.quantidade > MAX_TENTATIVAS;
}

// =============================================
// SEGURO - limite de tentativas de login
// No máximo 5 tentativas por email a cada 1 minuto. Passou disso: 429 até a janela acabar,
// mesmo com a senha certa. Força bruta fica inviável.
// =============================================
async function loginSeguro(email, senha) {
  if (excedeuLimite(email)) {
    throw erroHttp(429, "Muitas tentativas de login. Aguarde 1 minuto.");
  }

  const resultado = await verificarCredenciais(email, senha);

  if (resultado) {
    tentativasPorEmail.delete(email); // acertou: zera o contador
  }

  return resultado;
}

// =============================================
// VULNERÁVEL — API2:2023 Broken Authentication / A07:2025 Authentication Failures
// Login sem limite de tentativas: permite força bruta.
// =============================================
async function loginVulneravel(email, senha) {
  return verificarCredenciais(email, senha);
}

function listarTodos() {
  return usuarioDAO.listarTodos();
}

module.exports = {
  login: VULNERAVEL ? loginVulneravel : loginSeguro,
  listarTodos,
};
