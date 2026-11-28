const Joi = require("joi");

const comentarioSchema = Joi.object({
  descripcion: Joi.string().trim().max(500).required().messages({
    "string.empty": "La descripción no puede estar vacía",
    "string.max": "La descripción no puede superar los 500 caracteres",
    "any.required": "La descripción es obligatoria",
  }),
  userId: Joi.string().hex().length(24).required().messages({
    "string.empty": "El userId no puede estar vacío",
    "string.hex": "El userId debe ser un identificador válido de 24 caracteres",
    "string.length": "El userId debe tener 24 caracteres",
    "any.required": "El userId es obligatorio",
  }),
  postId: Joi.string().hex().length(24).required().messages({
    "string.empty": "El postId no puede estar vacío",
    "string.hex": "El postId debe ser un identificador válido de 24 caracteres",
    "string.length": "El postId debe tener 24 caracteres",
    "any.required": "El postId es obligatorio",
  }),
});

module.exports = {
  comentarioSchema,
};
