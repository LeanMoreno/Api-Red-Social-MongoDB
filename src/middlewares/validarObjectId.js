const { idMongoSchema } = require("../schemas/idSchemas");

const ejecutarValidacion = (paramName, req, res, next) => {
  const valor = req.params ? req.params[paramName] : undefined;
  const { error } = idMongoSchema.validate(valor);
  if (error) {
    return res.status(400).json({
      message: "Datos invalidos",
      error: `${paramName}: ${error.details[0].message}`,
    });
  }
  next();
};

const validarObjectId = (arg1, arg2, arg3) => {
  // Invocación directa como middleware: validarObjectId(req, res, next)
  if (arg1 && typeof arg1 === "object" && arg1.params && typeof arg3 === "function") {
    return ejecutarValidacion("id", arg1, arg2, arg3);
  }
  // Invocación como fábrica: validarObjectId("tagId")(req, res, next)
  const paramName = typeof arg1 === "string" ? arg1 : "id";
  return (req, res, next) => ejecutarValidacion(paramName, req, res, next);
};

module.exports = validarObjectId;
