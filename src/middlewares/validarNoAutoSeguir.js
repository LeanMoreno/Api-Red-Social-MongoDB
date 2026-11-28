const validarNoAutoSeguir = (req, res, next) => {
  if (req.params.id === req.params.targetId) {
    return res
      .status(400)
      .json({ message: "Un usuario no puede seguirse a si mismo" });
  }
  next();
};

module.exports = validarNoAutoSeguir;