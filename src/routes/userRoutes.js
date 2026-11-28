const { Router } = require("express");
const router = Router();

const userControllers = require("../controllers/userControllers");
const buscarUsuarioPorId = require("../middlewares/buscarUsuarioPorId");
const validarObjectId = require("../middlewares/validarObjectId");
const validarUsuario = require("../middlewares/validarUsuario");
const validarUsuarioPatch = require("../middlewares/validarUsuarioPatch");
const validarNoAutoSeguir = require("../middlewares/validarNoAutoSeguir");

router.get("/", userControllers.obtenerUsuarios);

router.get(
  "/:id",
  validarObjectId,
  buscarUsuarioPorId,
  userControllers.obtenerUsuario,
);

router.post("/", validarUsuario, userControllers.crearUsuario);

router.put(
  "/:id",
  validarObjectId,
  buscarUsuarioPorId,
  validarUsuario,
  userControllers.actualizarUsuario,
);

router.patch(
  "/:id",
  validarObjectId,
  buscarUsuarioPorId,
  validarUsuarioPatch,
  userControllers.modificarUsuario,
);

router.delete(
  "/:id",
  validarObjectId,
  buscarUsuarioPorId,
  userControllers.eliminarUsuario,
);

router.post(
  "/:id/seguir/:targetId",
  validarObjectId,
  validarObjectId("targetId"),
  validarNoAutoSeguir,
  buscarUsuarioPorId,
  userControllers.seguirUsuario,
);

router.delete(
  "/:id/dejar-de-seguir/:targetId",
  validarObjectId,
  validarObjectId("targetId"),
  buscarUsuarioPorId,
  userControllers.dejarDeSeguirUsuario,
);

router.get(
  "/:id/seguidores",
  validarObjectId,
  buscarUsuarioPorId,
  userControllers.obtenerSeguidores,
);

router.get(
  "/:id/seguidos",
  validarObjectId,
  buscarUsuarioPorId,
  userControllers.obtenerSeguidos,
);

module.exports = router;