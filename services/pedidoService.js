// services/pedidoService.js — Regras de negócio de Pedidos

const pedidoDAO = require("../dao/pedidoDAO");
const { VULNERAVEL } = require("../config");
const { erroHttp } = require("../middlewares/errorHandler");

// O dono vem do token (req.user), nunca de algo que o cliente escolhe
function listarDoUsuario(usuarioLogado) {
  return pedidoDAO.listarPorUsuario(usuarioLogado.id);
}

// =============================================
// SEGURO — verificação de autorização por objeto
// Além de estar logado, o usuário precisa ser o DONO do pedido.
// =============================================
async function buscarPorIdSeguro(id, usuarioLogado) {
  const pedido = await pedidoDAO.buscarPorId(id);

  if (!pedido) {
    throw erroHttp(404, "Pedido não encontrado");
  }
  if (pedido.usuario_id !== usuarioLogado.id) {
    throw erroHttp(403, "Este pedido pertence a outro usuário");
  }

  return pedido;
}

// =============================================
// VULNERÁVEL — API1:2023 Broken Object Level Authorization (BOLA)
// Demo: bola (Colega B)
// TODO(Colega B): devolver o pedido buscado pelo id SEM comparar o dono com o
// usuário logado, para demonstrar acesso ao pedido de outra pessoa.
// Enquanto não for implementado, usa a versão segura.
// =============================================
async function buscarPorIdVulneravel(id, usuarioLogado) {
  return buscarPorIdSeguro(id, usuarioLogado);
}

module.exports = {
  listarDoUsuario,
  buscarPorId: VULNERAVEL ? buscarPorIdVulneravel : buscarPorIdSeguro,
};
