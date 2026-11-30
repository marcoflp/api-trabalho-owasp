// db.js — Pool de conexões com o Postgres

const { Pool, types } = require("pg");

// NUMERIC chega do driver como string; converte para número no JSON (ex.: preço)
types.setTypeParser(types.builtins.NUMERIC, parseFloat);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Sem este listener, uma conexão ociosa que cai (ex.: restart do banco) derruba a API
pool.on("error", (erro) => console.error("Erro no pool do Postgres:", erro.message));

module.exports = pool;
