// middlewares/errorHandler.js — Tratamento centralizado de erros

const { VULNERAVEL } = require("../config");

// Cria um erro com status HTTP para os Services lançarem (ex.: 403, 404)
function erroHttp(statusCode, mensagem) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

// Erro do Postgres para texto com o caractere NUL (\0): entrada inválida, não falha do servidor
const PG_TEXTO_INVALIDO = "22021";

function errorHandler(err, req, res, next) {
  if (err.code === PG_TEXTO_INVALIDO) {
    err = erroHttp(400, "A entrada contém um caractere inválido");
  }

  const status = err.statusCode || err.status || 500;

  if (status >= 500) {
    console.error(`=== ERRO ${req.method} ${req.originalUrl} ===\n${err.stack}`);
  }

  // VULNERÁVEL — A10:2025 Mishandling of Exceptional Conditions
  // O erro interno vaza para o cliente: mensagem do banco, stack trace, caminhos de arquivo.
  if (VULNERAVEL) {
    return res.status(status).json({ sucesso: false, mensagem: err.message, stack: err.stack });
  }

  // SEGURO: detalhes ficam só no log do servidor; o cliente recebe uma mensagem genérica
  const mensagem = status >= 500 ? "Erro interno do servidor" : err.message;
  return res.status(status).json({ sucesso: false, mensagem });
}

module.exports = { errorHandler, erroHttp };
