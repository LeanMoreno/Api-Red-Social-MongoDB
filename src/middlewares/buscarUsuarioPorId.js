const { User } = require("../models");

const buscarUsuarioPorId = async (req, res, next) => {
  try {

    if (req.baseUrl.startsWith("/posts") || req.baseUrl.startsWith("/comentarios")) {
      if (req.body.userId === undefined) {
        return next();
      }
      const usuario = await User.findById(req.body.userId);
      if (!usuario) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      req.usuario = usuario;
      return next();
    }

    const usuario = await User.findById(req.params.id);

    if (!usuario) {
      return res.status(404).json({
        message: "Usuario no encontrado",
      });
    }

    req.usuario = usuario;

    if (req.params.targetId) {
      const usuarioObjetivo = await User.findById(req.params.targetId);
      if (!usuarioObjetivo) {
        return res.status(404).json({
          message: "Usuario objetivo no encontrado",
        });
      }
      req.usuarioObjetivo = usuarioObjetivo;
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = buscarUsuarioPorId;