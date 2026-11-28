const fs = require("fs");
const path = require("path");
const { Post } = require("../models");

const uploadsDir = path.join(process.cwd(), "uploads");

const obtenerPostsImages = async (req, res, next) => {
  try {
    const posts = await Post.find().select("_id imagenes");
    const todasLasImagenes = [];

    posts.forEach((post) => {
      (post.imagenes || []).forEach((img) => {
        todasLasImagenes.push({
          id: img._id,
          _id: img._id,
          url: img.url,
          postId: post._id,
          createdAt: img.createdAt,
        });
      });
    });

    res.status(200).json(todasLasImagenes);
  } catch (error) {
    next(error);
  }
};

const obtenerPostImage = async (req, res) => {
  res.status(200).json(req.post_image);
};

const crearPostImage = async (req, res, next) => {
  try {
    const { url, postId } = req.body;
    const post = req.post;

    const rutaImagen = req.file ? `/uploads/${req.file.filename}` : url;

    post.imagenes.push({ url: rutaImagen });
    await post.save();

    const nuevaImagen = post.imagenes[post.imagenes.length - 1];

    res.status(201).json({
      id: nuevaImagen._id,
      _id: nuevaImagen._id,
      url: nuevaImagen.url,
      postId: post._id,
      createdAt: nuevaImagen.createdAt,
    });
  } catch (error) {
    if (req.file && req.file.path) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (err) { }
    }
    next(error);
  }
};

const borrarArchivoLocal = async (urlImagen) => {
  if (urlImagen && urlImagen.startsWith("/uploads/")) {
    const fileName = urlImagen.replace("/uploads/", "");
    const filePath = path.join(uploadsDir, fileName);
    try {
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
      }
    } catch (fileErr) { }
  }
};

const actualizarPostImage = async (req, res, next) => {
  try {
    const post = req.postConImagen;
    const imagen = post.imagenes.id(req.params.id);
    const { url, postId } = req.body;

    const urlAnterior = imagen.url;
    const nuevaUrl = req.file ? `/uploads/${req.file.filename}` : url;

    if (postId && postId.toString() !== post._id.toString()) {
      const nuevoPost = req.post;

      post.imagenes.pull(imagen._id);
      await post.save();

      nuevoPost.imagenes.push({
        _id: imagen._id,
        url: nuevaUrl || urlAnterior,
        createdAt: imagen.createdAt,
      });
      await nuevoPost.save();

      if (nuevaUrl && nuevaUrl !== urlAnterior) {
        await borrarArchivoLocal(urlAnterior);
      }

      const imgActualizada = nuevoPost.imagenes.id(imagen._id);
      return res.status(200).json({
        id: imgActualizada._id,
        _id: imgActualizada._id,
        url: imgActualizada.url,
        postId: nuevoPost._id,
        createdAt: imgActualizada.createdAt,
      });
    }

    if (nuevaUrl) {
      imagen.url = nuevaUrl;
    }
    await post.save();

    if (nuevaUrl && nuevaUrl !== urlAnterior) {
      await borrarArchivoLocal(urlAnterior);
    }

    res.status(200).json({
      id: imagen._id,
      _id: imagen._id,
      url: imagen.url,
      postId: post._id,
      createdAt: imagen.createdAt,
    });
  } catch (error) {
    if (req.file && req.file.path) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (err) { }
    }
    next(error);
  }
};

const eliminarPostImage = async (req, res, next) => {
  try {
    const post = req.postConImagen;
    const imagen = post.imagenes.id(req.params.id);

    if (imagen && imagen.url && imagen.url.startsWith("/uploads/")) {
      const fileName = imagen.url.replace("/uploads/", "");
      const filePath = path.join(uploadsDir, fileName);
      try {
        if (fs.existsSync(filePath)) {
          await fs.promises.unlink(filePath);
        }
      } catch (fileErr) { }
    }

    post.imagenes.pull(req.params.id);
    await post.save();

    res.status(200).json({
      message: "Imagen del post eliminada correctamente",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerPostsImages,
  obtenerPostImage,
  crearPostImage,
  actualizarPostImage,
  eliminarPostImage,
};

