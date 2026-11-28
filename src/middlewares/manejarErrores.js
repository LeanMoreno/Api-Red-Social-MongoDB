const manejarErrores = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.code === 11000) {
    const campo = Object.keys(error.keyPattern || {})[0] || "valor";
    return res
      .status(409)
      .json({ message: `Ya existe un registro con ese ${campo}` });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Identificador invalido" });
  }

  if (error.name === "ValidationError") {
    const detalle = Object.values(error.errors)[0];
    return res
      .status(400)
      .json({ message: "Datos invalidos", error: detalle.message });
  }

  if (error.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ message: "El cuerpo de la solicitud no es un JSON valido" });
  }

  console.error(error);
  res.status(500).json({ message: "Error interno del servidor" });
};

module.exports = manejarErrores;
