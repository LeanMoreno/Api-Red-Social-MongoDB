const { Comment } = require("../models");

const buscarComentarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comentario = await Comment.findById(id).populate("userId", "nickName");

    if (!comentario) {
      return res.status(404).json({
        message: "Comentario no encontrado",
      });
    }

    req.comentario = comentario;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = buscarComentarioPorId;
