const { Router } = require("express");
const router = Router({ mergeParams: true });
const postImagesControllers = require("../controllers/postImagesControllers");
const validarPostImage = require("../middlewares/validarPostImage");
const validarObjectId = require("../middlewares/validarObjectId");
const buscarPostImagePorId = require("../middlewares/buscarPostImagePorId");
const validarPostImages = require("../middlewares/validarPostImages");
const buscarPostPorId = require("../middlewares/buscarPostPorId");

router.get("/", postImagesControllers.obtenerPostsImages);

router.get(
  "/:id",
  validarObjectId,
  buscarPostImagePorId,
  postImagesControllers.obtenerPostImage,
);

router.post(
  "/",
  validarPostImages,
  validarPostImage,
  buscarPostPorId,
  postImagesControllers.crearPostImage,
);

router.delete(
  "/:id",
  validarObjectId,
  buscarPostImagePorId,
  postImagesControllers.eliminarPostImage,
);

router.put(
  "/:id",
  validarObjectId,
  buscarPostImagePorId,
  validarPostImages,
  validarPostImage,
  buscarPostPorId,
  postImagesControllers.actualizarPostImage,
);

module.exports = router;
