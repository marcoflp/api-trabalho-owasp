// services/produtoService.js — Regras de negócio de Produtos

const produtoDAO = require("../dao/produtoDAO");

// Sem `nome` (ou vazio), a busca devolve todos os produtos
function buscarPorNome(nome) {
  return produtoDAO.buscarPorNome(nome);
}

module.exports = { buscarPorNome };
