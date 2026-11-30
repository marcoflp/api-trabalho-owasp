// controllers/pedidoController.js — Pedidos do usuário logado

const pedidoService = require("../services/pedidoService");

async function listar(req, res) {
  return res.status(200).json(await pedidoService.listarDoUsuario(req.user));
}

async function buscarPorId(req, res) {
  // Até 9 dígitos: cabe no INTEGER do Postgres (lixo vira 400, não 500)
  if (!/^\d{1,9}$/.test(req.params.id)) {
    return res.status(400).json({ sucesso: false, mensagem: "O id deve ser um número inteiro" });
  }

  const pedido = await pedidoService.buscarPorId(Number(req.params.id), req.user);
  return res.status(200).json(pedido);
}

module.exports = { listar, buscarPorId };
