const Joi = require("joi");

const postImageSchema = Joi.object({
  url: Joi.string().uri().max(500).messages({
    "string.empty": "La URL de la imagen no puede estar vacía",
    "string.uri": "La URL debe ser un enlace válido (ej. http://... o https://...)",
    "string.max": "La URL no puede superar los 500 caracteres",
  }),
  postId: Joi.string().hex().length(24).required().messages({
    "string.empty": "El id del post no puede estar vacío",
    "string.hex": "El id del post debe ser un identificador válido de 24 caracteres",
    "string.length": "El id del post debe tener 24 caracteres",
    "any.required": "El id del post es obligatorio",
  }),
});

module.exports = {
  postImageSchema,
};

