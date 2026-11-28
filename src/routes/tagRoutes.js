const { Router } = require("express");
const router = Router();
const tagControllers = require("../controllers/tagControllers");
const buscarTagPorId = require("../middlewares/buscarTagPorId");
const validarObjectId = require("../middlewares/validarObjectId");
const validarTag = require("../middlewares/validarTag");

router.get("/", tagControllers.obtenerTags);

router.get(
  "/:id",
  validarObjectId,
  buscarTagPorId,
  tagControllers.obtenerTag
);

router.get(
  "/:id/posts",
  validarObjectId,
  buscarTagPorId,
  tagControllers.obtenerPostsPorTag
);

router.post("/", validarTag, tagControllers.crearTag);

router.put(
  "/:id",
  validarObjectId,
  buscarTagPorId,
  validarTag,
  tagControllers.actualizarTag
);

router.delete(
  "/:id",
  validarObjectId,
  buscarTagPorId,
  tagControllers.eliminarTag
);

module.exports = router;
