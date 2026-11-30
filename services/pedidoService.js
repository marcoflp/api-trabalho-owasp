// services/pedidoService.js — Regras de negócio de Pedidos

const pedidoDAO = require("../dao/pedidoDAO");
const { VULNERAVEL } = require("../config");
const { erroHttp } = require("../middlewares/errorHandler");

// O dono vem do token (req.user), nunca de algo que o cliente escolhe
function listarDoUsuario(usuarioLogado) {
  return pedidoDAO.listarPorUsuario(usuarioLogado.id);
}

// =============================================
// SEGURO - API1:2023: filtra pelo dono do token.
// Pedido alheio responde 404 (não revela que ele existe).
// =============================================
async function buscarPorIdSeguro(id, usuarioLogado) {
  const pedido = await pedidoDAO.buscarPorIdDoUsuario(id, usuarioLogado.id);

  if (!pedido) {
    throw erroHttp(404, "Pedido não encontrado");
  }

  return pedido;
}

// =============================================
// VULNERÁVEL — API1:2023 Broken Object Level Authorization (BOLA)
// Busca só pelo id, sem conferir o dono: qualquer usuário lê qualquer pedido.
// =============================================
async function buscarPorIdVulneravel(id) {
  const pedido = await pedidoDAO.buscarPorId(id);

  if (!pedido) {
    throw erroHttp(404, "Pedido não encontrado");
  }

  return pedido;
}

module.exports = {
  listarDoUsuario,
  buscarPorId: VULNERAVEL ? buscarPorIdVulneravel : buscarPorIdSeguro,
};
