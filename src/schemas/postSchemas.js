const Joi = require("joi");

const postSchema = Joi.object({
  descripcion: Joi.string().trim().min(3).max(500).required().messages({
    "string.empty": "el post debe tener descripcion",
    "string.min": "la descripcion debe tener al menos 3 caracteres",
    "string.max": "la descripcion no puede superar los 500 caracteres",
    "any.required": "la descripcion es obligatoria",
  }),
  userId: Joi.string().hex().length(24).required().messages({
    "string.empty": "El id usuario no puede estar vacío",
    "string.hex": "El id usuario debe ser un identificador válido de 24 caracteres",
    "string.length": "El id usuario debe tener 24 caracteres",
    "any.required": "El id usuario es obligatorio",
  }),
  imagenes: Joi.array()
    .items(
      Joi.object({
        url: Joi.string().uri().max(500).required(),
      }),
      Joi.string().uri().max(500)
    )
    .optional()
    .messages({
      "array.base": "imagenes debe ser una lista de URLs u objetos con url",
      "string.uri": "Cada imagen debe tener una URL válida (http:// o https://)",
    }),
});

const postPatchSchema = Joi.object({
  descripcion: Joi.string().trim().min(3).max(500).messages({
    "string.empty": "el post debe tener descripcion",
    "string.min": "la descripcion debe tener al menos 3 caracteres",
    "string.max": "la descripcion no puede superar los 500 caracteres",
  }),
  userId: Joi.string().hex().length(24).messages({
    "string.empty": "El id usuario no puede estar vacío",
    "string.hex": "El id usuario debe ser un identificador válido de 24 caracteres",
    "string.length": "El id usuario debe tener 24 caracteres",
  }),
})
  .min(1)
  .messages({
    "object.min": "Debe enviar al menos un campo válido para modificar",
  });

module.exports = {
  postSchema,
  postPatchSchema,
};
