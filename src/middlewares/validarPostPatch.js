const { postPatchSchema } = require("../schemas/postSchemas");

const validarPostPatch = (req, res, next) => {
  const { error } = postPatchSchema.validate(req.body);
  if (error) {
    return res
      .status(400)
      .json({ message: "Datos invalidos", error: error.details[0].message });
  }
  next();
};

module.exports = validarPostPatch;