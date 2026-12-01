// dao/produtoDAO.js — Acesso a dados de Produtos

const db = require("../db");
const { VULNERAVEL } = require("../config");

// =============================================
// SEGURO — query parametrizada
// O valor de `nome` vai separado do SQL ($1): o banco nunca o interpreta como código.
// =============================================
async function buscarPorNomeSeguro(nome) {
  const { rows } = await db.query(
    "SELECT id, nome, preco FROM produtos WHERE nome ILIKE $1 ORDER BY id",
    [`%${nome}%`]
  );
  return rows;
}

// =============================================
// VULNERÁVEL — A05:2025 Injection (SQL Injection)
// Demo: sql-injection (Colega A)
// TODO(Colega A): montar a query concatenando `nome` direto na string SQL,
// sem parâmetro ($1), para demonstrar SQL Injection na busca.
// Enquanto não for implementado, usa a versão segura.
// =============================================
async function buscarPorNomeVulneravel(nome) {
  // Intencionalmente inseguro: entrada do cliente é interpretada como parte do SQL.
  // Use apenas no laboratório local, com a role `api` de leitura.
  const { rows } = await db.query(
    `SELECT id, nome, preco FROM produtos WHERE nome ILIKE '%${nome}%' ORDER BY id`
  );
  return rows;
}

module.exports = {
  buscarPorNome: VULNERAVEL ? buscarPorNomeVulneravel : buscarPorNomeSeguro,
};
