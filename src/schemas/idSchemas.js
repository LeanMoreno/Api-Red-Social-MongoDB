const Joi = require("joi");

const idMongoSchema = Joi.string()
  .hex()
  .length(24)
  .required()
  .messages({
    "string.base": "El id debe ser un texto",
    "string.empty": "El id no puede estar vacío",
    "string.hex": "El id debe ser un identificador válido de 24 caracteres hexadecimales",
    "string.length": "El id debe tener 24 caracteres",
    "any.required": "El id es obligatorio",
  });

module.exports = {
  idMongoSchema,
};

