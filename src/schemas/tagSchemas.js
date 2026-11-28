const Joi = require("joi");

const tagSchema = Joi.object({
  nombre: Joi.string().trim().max(50).required().messages({
    "string.empty": "El nombre no puede estar vacío",
    "string.max": "El nombre no puede superar los 50 caracteres",
    "any.required": "El nombre es obligatorio",
  }),
});

module.exports = {
  tagSchema,
};
