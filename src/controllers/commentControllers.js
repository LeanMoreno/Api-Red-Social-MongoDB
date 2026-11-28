const { Comment, User, Post } = require("../models");

const formatearComentario = (c) => {
  const cJson = c.toJSON();
  return {
    id: cJson._id,
    _id: cJson._id,
    descripcion: cJson.descripcion,
    userId: cJson.userId?._id || cJson.userId,
    usuario: cJson.userId ? { nickName: cJson.userId.nickName } : undefined,
    postId: cJson.postId,
    createdAt: cJson.createdAt,
    updatedAt: cJson.updatedAt,
    visible: cJson.visible,
  };
};

const obtenerComentarios = async (req, res, next) => {
  try {
    const comentarios = await Comment.find().populate("userId", "nickName");
    res.status(200).json(comentarios.map(formatearComentario));
  } catch (error) {
    next(error);
  }
};

const obtenerComentario = async (req, res) => {
  res.status(200).json(formatearComentario(req.comentario));
};

const obtenerComentariosPorPost = async (req, res, next) => {
  try {
    const comentarios = await Comment.find({
      postId: req.post._id,
      createdAt: { $gte: Comment.obtenerFechaLimite() },
    })
      .populate("userId", "nickName")
      .sort({ createdAt: -1 });

    const filtrados = comentarios
      .filter((c) => c.visible)
      .map(formatearComentario);

    res.status(200).json(filtrados);
  } catch (error) {
    next(error);
  }
};

const crearComentario = async (req, res, next) => {
  try {
    const { descripcion, userId, postId } = req.body;

    const comentario = await Comment.create({
      descripcion,
      userId,
      postId,
    });

    res
      .status(201)
      .json({ message: "Comentario creado con exito", comentario });
  } catch (error) {
    next(error);
  }
};

const actualizarComentario = async (req, res, next) => {
  try {
    const { descripcion, userId, postId } = req.body;

    const comentario = req.comentario;

    comentario.descripcion = descripcion;
    comentario.userId = userId;
    comentario.postId = postId;
    await comentario.save();

    res
      .status(200)
      .json({ message: "Comentario actualizado con exito", comentario });
  } catch (error) {
    next(error);
  }
};

const eliminarComentario = async (req, res, next) => {
  try {
    const comentario = req.comentario;
    await comentario.deleteOne();
    res.status(200).json({ message: "Comentario eliminado con exito" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerComentarios,
  obtenerComentario,
  obtenerComentariosPorPost,
  crearComentario,
  actualizarComentario,
  eliminarComentario,
};
