// routes/produtoRoutes.js — Catálogo de produtos (público)

const express = require("express");
const produtoController = require("../controllers/produtoController");

const router = express.Router();

router.get("/", produtoController.buscar);

module.exports = router;
