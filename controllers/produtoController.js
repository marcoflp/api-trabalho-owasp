// controllers/produtoController.js — Busca de produtos

const produtoService = require("../services/produtoService");

// GET /produtos?nome=caneca
async function buscar(req, res) {
  const nome = String(req.query.nome ?? "");
  return res.status(200).json(await produtoService.buscarPorNome(nome));
}

module.exports = { buscar };
