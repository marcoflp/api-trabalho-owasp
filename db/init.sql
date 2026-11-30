-- db/init.sql — Schema e seed. Roda só quando o banco nasce (o compose usa tmpfs,
-- então todo `docker compose restart db` volta a este estado).

CREATE EXTENSION IF NOT EXISTS pgcrypto; -- crypt()/gen_salt('bf') = hash bcrypt

CREATE TABLE usuarios (
  id    SERIAL PRIMARY KEY,
  nome  TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha TEXT NOT NULL, -- hash bcrypt, nunca texto puro
  role  TEXT NOT NULL CHECK (role IN ('user', 'admin'))
);

CREATE TABLE produtos (
  id    SERIAL PRIMARY KEY,
  nome  TEXT NOT NULL,
  preco NUMERIC(10, 2) NOT NULL
);

CREATE TABLE pedidos (
  id               SERIAL PRIMARY KEY,
  usuario_id       INTEGER NOT NULL REFERENCES usuarios(id),
  produto_id       INTEGER NOT NULL REFERENCES produtos(id),
  quantidade       INTEGER NOT NULL,
  endereco_entrega TEXT NOT NULL
);

-- Usuários de teste (senhas só de laboratório)
INSERT INTO usuarios (nome, email, senha, role) VALUES
  ('Alice', 'alice@loja.test', crypt('alice123', gen_salt('bf', 10)), 'user'),  -- id 1
  ('Admin', 'admin@loja.test', crypt('admin123', gen_salt('bf', 10)), 'admin'), -- id 2
  ('Bob',   'bob@loja.test',   crypt('123456',   gen_salt('bf', 10)), 'user');  -- id 3 (senha fraca: demo auth-fraca)

INSERT INTO produtos (nome, preco) VALUES
  ('Caneca OWASP',          39.90),
  ('Camiseta Hacker',       79.90),
  ('Adesivo SQL Injection',  9.90),
  ('Moletom Zero Trust',   189.90),
  ('Caneca Cafe Seguro',    44.90),
  ('Mouse Pad Burp',        59.90);

-- Ids intercalados de propósito: pedidos ímpares são da Alice, pares do Admin; 5 e 6 do Bob
INSERT INTO pedidos (usuario_id, produto_id, quantidade, endereco_entrega) VALUES
  (1, 1, 2, 'Rua das Flores, 100 - Passo Fundo/RS'), -- 1 Alice
  (2, 4, 1, 'Av. Brasil, 2000 - Passo Fundo/RS'),    -- 2 Admin
  (1, 3, 5, 'Rua das Flores, 100 - Passo Fundo/RS'), -- 3 Alice
  (2, 2, 3, 'Av. Brasil, 2000 - Passo Fundo/RS'),    -- 4 Admin
  (3, 6, 1, 'Rua Independência, 55 - Passo Fundo/RS'), -- 5 Bob
  (3, 5, 2, 'Rua Independência, 55 - Passo Fundo/RS'); -- 6 Bob

-- Menor privilégio: a API só lê. O usuário dela não é superusuário nem pode alterar dados.
CREATE ROLE api LOGIN PASSWORD 'api';
GRANT SELECT ON usuarios, produtos, pedidos TO api;
