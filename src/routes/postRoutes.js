const { Router } = require("express");
const router = Router();

const postControllers = require("../controllers/postControllers");
const validarObjectId = require("../middlewares/validarObjectId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");
const validarPost = require("../middlewares/validarPost");
const validarPostPatch = require("../middlewares/validarPostPatch");
const buscarUsuarioPorId = require("../middlewares/buscarUsuarioPorId");
const cachePosts = require("../middlewares/cachePosts");

router.get("/", cachePosts, postControllers.obtenerPosts);

router.get(
  "/:id",
  validarObjectId,
  cachePosts,
  buscarPostPorId,
  postControllers.obtenerPost
);

router.post("/",
  validarPost,
  buscarUsuarioPorId,
  postControllers.crearPost);

router.put(
  "/:id",
  validarObjectId,
  validarPost,
  buscarPostPorId,
  buscarUsuarioPorId,
  postControllers.actualizarPost
);

router.delete(
  "/:id",
  validarObjectId,
  buscarPostPorId,
  postControllers.eliminarPost
);

router.patch(
  "/:id",
  validarObjectId,
  validarPostPatch,
  buscarPostPorId,
  buscarUsuarioPorId,
  postControllers.modificarPost
);

module.exports = router;
