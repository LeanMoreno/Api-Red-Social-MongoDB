const { usuarioPatchSchema } = require("../schemas/userSchemas");

const validarUsuarioPatch = (req, res, next) => {
  const { error } = usuarioPatchSchema.validate(req.body);
  if (error) {
    return res
      .status(400)
      .json({ message: "Datos invalidos", error: error.details[0].message });
  }
  next();
};

module.exports = validarUsuarioPatch;