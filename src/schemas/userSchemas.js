const Joi = require("joi");

const usuarioSchema = Joi.object({
  nickName: Joi.string().trim().min(3).max(100).required().messages({
    "string.empty": "El nombre no puede estar vacío",
    "string.min": "El nombre debe tener al menos 3 caracteres",
    "string.max": "El nombre no puede superar los 100 caracteres",
    "any.required": "El nombre es obligatorio",
  }),
});

const usuarioPatchSchema = Joi.object({
  nickName: Joi.string().trim().min(3).max(100).messages({
    "string.empty": "El nombre no puede estar vacío",
    "string.min": "El nombre debe tener al menos 3 caracteres",
    "string.max": "El nombre no puede superar los 100 caracteres",
  }),
})
  .min(1)
  .messages({
    "object.min": "Debe enviar al menos un campo válido para modificar",
  });

module.exports = {
  usuarioSchema,
  usuarioPatchSchema,
};
