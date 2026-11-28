const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    descripcion: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
      maxlength: 500,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El userId es obligatorio"],
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: [true, "El postId es obligatorio"],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

const obtenerFechaLimite = () => {
  const parsedMonths = Number(process.env.MONTHS_TO_HIDE_COMMENTS);
  const months =
    Number.isNaN(parsedMonths) || parsedMonths < 0 ? 6 : parsedMonths;
  const limitDate = new Date();
  limitDate.setMonth(limitDate.getMonth() - months);
  return limitDate;
};

commentSchema.statics.obtenerFechaLimite = obtenerFechaLimite;

/**
 * Atributo virtual requerido por la consigna:
 * Determina si el comentario sigue visible según la cantidad de meses configurada en MONTHS_TO_HIDE_COMMENTS.
 */

commentSchema.virtual("visible").get(function () {
  const fecha = this.createdAt || new Date();
  return fecha >= obtenerFechaLimite();
});

module.exports = mongoose.model("Comment", commentSchema);
