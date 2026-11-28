const { Post } = require("../models");

const buscarPostImagePorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findOne({ "imagenes._id": id });

    if (!post) {
      return res.status(404).json({
        message: "Imagen del post no encontrada",
      });
    }

    const imagen = post.imagenes.id(id);
    if (!imagen) {
      return res.status(404).json({
        message: "Imagen del post no encontrada",
      });
    }

    req.post_image = {
      id: imagen._id,
      _id: imagen._id,
      url: imagen.url,
      postId: post._id,
      createdAt: imagen.createdAt,
    };
    req.postConImagen = post;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = buscarPostImagePorId;
