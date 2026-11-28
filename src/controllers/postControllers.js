const path = require("path");
const fs = require("fs");
const { User, Post, Comment } = require("../models");

const obtenerPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .populate("userId", "nickName")
      .populate("tags", "nombre")
      .sort({ createdAt: -1 });

    const postsFormateados = posts.map((post) => {
      const p = post.toJSON();
      return {
        id: p._id,
        _id: p._id,
        descripcion: p.descripcion,
        userId: p.userId?._id || p.userId,
        usuario: p.userId ? { nickName: p.userId.nickName } : undefined,
        tags: (p.tags || []).map((t) => ({
          id: t._id,
          _id: t._id,
          nombre: t.nombre,
        })),
        imagenes: (p.imagenes || []).map((img) => ({
          id: img._id,
          _id: img._id,
          url: img.url,
        })),
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    res.status(200).json(postsFormateados);
  } catch (error) {
    next(error);
  }
};

const obtenerPost = async (req, res, next) => {
  try {
    const post = await req.post.populate([
      { path: "userId", select: "nickName" },
      { path: "tags", select: "nombre" },
    ]);

    const comentarios = await Comment.find({
      postId: post._id,
      createdAt: { $gte: Comment.obtenerFechaLimite() },
    })
      .populate("userId", "nickName")
      .sort({ createdAt: -1 });

    const comentariosVisibles = comentarios
      .filter((c) => c.visible)
      .map((c) => {
        const cJson = c.toJSON();
        return {
          id: cJson._id,
          _id: cJson._id,
          descripcion: cJson.descripcion,
          userId: cJson.userId?._id || cJson.userId,
          usuario: cJson.userId
            ? { nickName: cJson.userId.nickName }
            : undefined,
          postId: cJson.postId,
          createdAt: cJson.createdAt,
          updatedAt: cJson.updatedAt,
          visible: cJson.visible,
        };
      });

    const p = post.toJSON();
    const resultado = {
      id: p._id,
      _id: p._id,
      descripcion: p.descripcion,
      userId: p.userId?._id || p.userId,
      usuario: p.userId ? { nickName: p.userId.nickName } : undefined,
      tags: (p.tags || []).map((t) => ({
        id: t._id,
        _id: t._id,
        nombre: t.nombre,
      })),
      imagenes: (p.imagenes || []).map((img) => ({
        id: img._id,
        _id: img._id,
        url: img.url,
      })),
      comentarios: comentariosVisibles,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

const crearPost = async (req, res, next) => {
  try {
    const { descripcion, userId, imagenes } = req.body;
    const imagenesFormateadas = Array.isArray(imagenes)
      ? imagenes.map((img) => (typeof img === "string" ? { url: img } : { url: img.url }))
      : [];
    const post = await Post.create({
      descripcion,
      userId,
      imagenes: imagenesFormateadas,
    });
    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
};

const actualizarPost = async (req, res, next) => {
  try {
    const { descripcion, userId } = req.body;

    const post = req.post;
    post.descripcion = descripcion;
    post.userId = userId;
    await post.save();

    res.status(200).json(post);
  } catch (error) {
    next(error);
  }
};

const modificarPost = async (req, res, next) => {
  try {
    const post = req.post;

    if (req.body.userId !== undefined) {
      post.userId = req.body.userId;
    }

    if (req.body.descripcion !== undefined) {
      post.descripcion = req.body.descripcion;
    }

    await post.save();

    res.status(200).json(post);
  } catch (error) {
    next(error);
  }
};

const eliminarPost = async (req, res, next) => {
  try {
    const post = req.post;
    const uploadsDir = path.join(process.cwd(), "uploads");

    if (post.imagenes && post.imagenes.length > 0) {
      for (const img of post.imagenes) {
        if (img.url && img.url.startsWith("/uploads/")) {
          const filePath = path.join(
            uploadsDir,
            img.url.replace("/uploads/", ""),
          );
          try {
            if (fs.existsSync(filePath)) {
              await fs.promises.unlink(filePath);
            }
          } catch (err) {
            // Ignorar error al limpiar archivo
          }
        }
      }
    }

    await Comment.deleteMany({ postId: post._id });
    await post.deleteOne();

    res.status(200).json({
      message: "Post eliminado correctamente",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerPosts,
  obtenerPost,
  crearPost,
  actualizarPost,
  modificarPost,
  eliminarPost,
};
