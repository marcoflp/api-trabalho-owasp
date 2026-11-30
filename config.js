// config.js — Modo de segurança da demo: "seguro" (padrão) ou "vulneravel"

const MODO = process.env.SECURITY_MODE || "seguro";

// Falha na hora em vez de cair em silêncio no modo seguro (ex.: "vulnerável" com acento)
if (MODO !== "seguro" && MODO !== "vulneravel") {
  throw new Error(`SECURITY_MODE inválido: "${MODO}". Use "seguro" ou "vulneravel".`);
}

module.exports = {
  MODO,
  VULNERAVEL: MODO === "vulneravel",
};
