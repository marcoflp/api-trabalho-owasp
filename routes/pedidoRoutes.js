// routes/pedidoRoutes.js — Pedidos (exige login)

const express = require("express");
const pedidoController = require("../controllers/pedidoController");
const { autenticar } = require("../middlewares/authMiddleware");

const router = express.Router();
router.use(autenticar);

router.get("/", pedidoController.listar);
router.get("/:id", pedidoController.buscarPorId);

module.exports = router;
