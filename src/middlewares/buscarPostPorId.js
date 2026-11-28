const fs = require("fs");
const { Post } = require("../models");

const buscarPostPorId = async (req, res, next) => {
  try {
    const usaPostIdDelBody =
      req.baseUrl.startsWith("/comentarios") ||
      req.baseUrl.startsWith("/posts/image");
    const id = usaPostIdDelBody ? req.body.postId : req.params.id;

    if (req.postConImagen && req.postConImagen._id.toString() === id.toString()) {
      req.post = req.postConImagen;
      return next();
    }

    const post = await Post.findById(id);

    if (!post) {
      if (req.file && req.file.path) {
        try {
          await fs.promises.unlink(req.file.path);
        } catch (err) { }
      }
      return res.status(404).json({
        message: "Post no encontrado",
      });
    }

    req.post = post;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = buscarPostPorId;
