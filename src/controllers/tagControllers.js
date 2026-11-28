const { Tag, Post } = require("../models");

const obtenerTags = async (req, res, next) => {
  try {
    const tags = await Tag.find().select("_id nombre createdAt updatedAt");
    res.status(200).json(tags);
  } catch (error) {
    next(error);
  }
};

const obtenerTag = async (req, res) => {
  res.status(200).json(req.tag);
};

const obtenerPostsPorTag = async (req, res, next) => {
  try {
    const posts = await Post.find({ tags: req.tag._id }).select(
      "_id descripcion userId createdAt"
    );
    res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
};

const crearTag = async (req, res, next) => {
  try {
    const { nombre } = req.body;
    const tag = await Tag.create({ nombre });
    res.status(201).json({ message: "Tag creado con exito", tag });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "El tag ya existe" });
    }
    next(error);
  }
};

const actualizarTag = async (req, res, next) => {
  try {
    const tag = req.tag;
    const { nombre } = req.body;

    tag.nombre = nombre;
    await tag.save();

    res.status(200).json({ message: "Tag actualizado con exito", tag });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "El tag ya existe" });
    }
    next(error);
  }
};

const eliminarTag = async (req, res, next) => {
  try {
    const tag = req.tag;

    // Quitar la referencia del tag en todos los posts
    await Post.updateMany(
      { tags: tag._id },
      { $pull: { tags: tag._id } }
    );

    await tag.deleteOne();

    res.status(200).json({ message: "Tag eliminado con exito" });
  } catch (error) {
    next(error);
  }
};

const agregarTagAPost = async (req, res, next) => {
  try {
    const post = req.post;
    const tagId = req.tag._id;
    const yaAsociado = post.tags.some(
      (tId) => tId.toString() === tagId.toString()
    );
    if (yaAsociado) {
      return res.status(409).json({ message: "El tag ya esta asociado al post" });
    }
    post.tags.push(tagId);
    await post.save();
    res.status(200).json({ message: "Tag asociado al post correctamente" });
  } catch (error) {
    next(error);
  }
};

const quitarTagDePost = async (req, res, next) => {
  try {
    const post = req.post;
    const tagId = req.tag._id;
    const estaAsociado = post.tags.some(
      (tId) => tId.toString() === tagId.toString()
    );
    if (!estaAsociado) {
      return res.status(404).json({ message: "El tag no esta asociado al post" });
    }
    post.tags.pull(tagId);
    await post.save();
    res.status(200).json({ message: "Tag desasociado del post correctamente" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerTags,
  obtenerTag,
  obtenerPostsPorTag,
  crearTag,
  actualizarTag,
  eliminarTag,
  agregarTagAPost,
  quitarTagDePost,
};
