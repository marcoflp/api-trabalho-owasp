// dao/pedidoDAO.js — Acesso a dados de Pedidos

const db = require("../db");

const SELECT_PEDIDO = `
  SELECT p.id, p.usuario_id, pr.nome AS produto, p.quantidade,
         p.quantidade * pr.preco AS total, p.endereco_entrega
  FROM pedidos p
  JOIN produtos pr ON pr.id = p.produto_id`;

async function listarPorUsuario(usuarioId) {
  const { rows } = await db.query(`${SELECT_PEDIDO} WHERE p.usuario_id = $1 ORDER BY p.id`, [usuarioId]);
  return rows;
}

async function buscarPorId(id) {
  const { rows } = await db.query(`${SELECT_PEDIDO} WHERE p.id = $1`, [id]);
  return rows[0];
}

async function buscarPorIdDoUsuario(id, usuarioId) {
  const { rows } = await db.query(`${SELECT_PEDIDO} WHERE p.id = $1 AND p.usuario_id = $2`, [id, usuarioId]);
  return rows[0];
}

module.exports = { listarPorUsuario, buscarPorId, buscarPorIdDoUsuario };
