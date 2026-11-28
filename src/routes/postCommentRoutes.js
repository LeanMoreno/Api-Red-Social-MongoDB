const { Router } = require("express");
const router = Router({ mergeParams: true });
const commentControllers = require("../controllers/commentControllers");
const validarObjectId = require("../middlewares/validarObjectId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");

router.get(
  "/",
  validarObjectId,
  buscarPostPorId,
  commentControllers.obtenerComentariosPorPost
);

module.exports = router;
