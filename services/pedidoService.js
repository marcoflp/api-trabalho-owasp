// Regras de negócio de Pedidos

const pedidoDAO = require("../dao/pedidoDAO");
const { VULNERAVEL } = require("../config");
const { erroHttp } = require("../middlewares/errorHandler");

// O dono vem do token (req.user), nunca de algo que o cliente escolhe
function listarDoUsuario(usuarioLogado) {
  return pedidoDAO.listarPorUsuario(usuarioLogado.id);
}

// =============================================
// SEGURO (API1:2023): filtra pelo dono do token. Pedido de outro usuário dá 404.
// =============================================
async function buscarPorIdSeguro(id, usuarioLogado) {
  const pedido = await pedidoDAO.buscarPorIdDoUsuario(id, usuarioLogado.id);

  if (!pedido) {
    throw erroHttp(404, "Pedido não encontrado");
  }

  return pedido;
}

// =============================================
// VULNERÁVEL (API1:2023 BOLA): busca só pelo id, sem conferir o dono.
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
