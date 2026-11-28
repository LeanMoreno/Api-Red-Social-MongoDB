const { Router } = require("express");
const router = Router();
const commentControllers = require("../controllers/commentControllers");
const buscarComentarioPorId = require("../middlewares/buscarComentarioPorId");
const validarObjectId = require("../middlewares/validarObjectId");
const validarComentario = require("../middlewares/validarComentario");
const buscarUsuarioPorId = require("../middlewares/buscarUsuarioPorId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");

router.get("/", commentControllers.obtenerComentarios);

router.get(
  "/:id",
  validarObjectId,
  buscarComentarioPorId,
  commentControllers.obtenerComentario
);

router.post("/",
  validarComentario,
  buscarUsuarioPorId,
  buscarPostPorId,
  commentControllers.crearComentario);

router.put(
  "/:id",
  validarObjectId,
  buscarComentarioPorId,
  validarComentario,
  buscarUsuarioPorId,
  buscarPostPorId,
  commentControllers.actualizarComentario
);

router.delete(
  "/:id",
  validarObjectId,
  buscarComentarioPorId,
  commentControllers.eliminarComentario
);

module.exports = router;
