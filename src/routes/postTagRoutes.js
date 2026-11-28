const { Router } = require("express");
const router = Router({ mergeParams: true });
const tagControllers = require("../controllers/tagControllers");
const validarObjectId = require("../middlewares/validarObjectId");
const buscarPostPorId = require("../middlewares/buscarPostPorId");
const buscarTagPorId = require("../middlewares/buscarTagPorId");

router.post(
  "/:tagId",
  validarObjectId,
  validarObjectId("tagId"),
  buscarPostPorId,
  buscarTagPorId,
  tagControllers.agregarTagAPost
);

router.delete(
  "/:tagId",
  validarObjectId,
  validarObjectId("tagId"),
  buscarPostPorId,
  buscarTagPorId,
  tagControllers.quitarTagDePost
);

module.exports = router;
