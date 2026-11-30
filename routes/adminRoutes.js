// routes/adminRoutes.js — Área administrativa (exige login + role admin)

const express = require("express");
const usuarioController = require("../controllers/usuarioController");
const { autenticar, exigirAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();
router.use(autenticar, exigirAdmin);

router.get("/usuarios", usuarioController.listar);

module.exports = router;
