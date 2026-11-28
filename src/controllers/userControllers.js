const { User, Post, Comment } = require("../models");
const fs = require("fs");
const path = require("path");

const obtenerUsuarios = async (req, res, next) => {
  try {
    const usuarios = await User.find().select(
      "_id nickName createdAt updatedAt",
    );
    res.status(200).json(usuarios);
  } catch (error) {
    next(error);
  }
};

const obtenerUsuario = async (req, res) => {
  res.status(200).json(req.usuario);
};

const crearUsuario = async (req, res, next) => {
  try {
    const { nickName } = req.body;
    const usuario = await User.create({ nickName });
    res.status(201).json({ message: "Usuario creado con exito", usuario });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "El nickName ya está en uso" });
    }
    next(error);
  }
};

const actualizarUsuario = async (req, res, next) => {
  try {
    const usuario = req.usuario;
    const { nickName } = req.body;

    usuario.nickName = nickName;
    await usuario.save();

    res
      .status(200)
      .json({ message: "Usuario actualizado con exito!!!", usuario });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "El nickName ya esta en uso" });
    }
    next(error);
  }
};

const modificarUsuario = async (req, res, next) => {
  try {
    const usuario = req.usuario;
    if (req.body.nickName !== undefined) {
      usuario.nickName = req.body.nickName;
    }
    await usuario.save();

    res.status(200).json({
      message: "Usuario modificado con éxito",
      usuario,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "El nickName ya esta en uso" });
    }
    next(error);
  }
};

const eliminarUsuario = async (req, res, next) => {
  try {
    const usuario = req.usuario;
    const userId = usuario._id;
    const uploadsDir = path.join(process.cwd(), "uploads");

    // Eliminación en cascada de comentarios del usuario
    await Comment.deleteMany({ userId });

    // Eliminación en cascada de posts del usuario, sus imágenes físicas y sus comentarios
    const posts = await Post.find({ userId });
    for (const post of posts) {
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
    }

    // Quitar al usuario de seguidores y seguidos de otros usuarios
    await User.updateMany(
      { $or: [{ followers: userId }, { following: userId }] },
      { $pull: { followers: userId, following: userId } },
    );

    await usuario.deleteOne();

    res.status(200).json({
      message: "Usuario eliminado con exito",
    });
  } catch (error) {
    next(error);
  }
};

const seguirUsuario = async (req, res, next) => {
  try {
    const { targetId } = req.params;
    const usuario = req.usuario;
    const usuarioASeguir = req.usuarioObjetivo;

    const yaLoSigue = usuario.following.some(
      (idUsuario) => idUsuario.toString() === targetId.toString(),
    );
    if (yaLoSigue) {
      return res.status(409).json({ message: "Ya sigues a este usuario" });
    }
    usuario.following.push(targetId);
    await usuario.save();
    usuarioASeguir.followers.push(usuario._id);
    await usuarioASeguir.save();
    res.status(200).json({ message: "Usuario seguido con exito" });
  } catch (error) {
    next(error);
  }
};

const dejarDeSeguirUsuario = async (req, res, next) => {
  try {
    const { targetId } = req.params;
    const usuario = req.usuario;
    const usuarioADejar = req.usuarioObjetivo;

    const loSigue = usuario.following.some(
      (idUsuario) => idUsuario.toString() === targetId.toString(),
    );
    if (!loSigue) {
      return res.status(404).json({ message: "No sigues a este usuario" });
    }

    usuario.following.pull(targetId);
    await usuario.save();
    usuarioADejar.followers.pull(usuario._id);
    await usuarioADejar.save();
    res.status(200).json({
      message: `Has dejado de seguir al usuario ${usuarioADejar.nickName} correctamente`,
    });
  } catch (error) {
    next(error);
  }
};

const obtenerSeguidores = async (req, res, next) => {
  try {
    const usuario = await req.usuario.populate(
      "followers",
      "_id nickName",
    );
    res.status(200).json(usuario.followers);
  } catch (error) {
    next(error);
  }
};

const obtenerSeguidos = async (req, res, next) => {
  try {
    const usuario = await req.usuario.populate(
      "following",
      "_id nickName",
    );

    res.status(200).json(usuario.following);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  modificarUsuario,
  eliminarUsuario,
  seguirUsuario,
  dejarDeSeguirUsuario,
  obtenerSeguidores,
  obtenerSeguidos,
};
