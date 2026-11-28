const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre del tag es obligatorio"],
      unique: true,
      trim: true,
      maxlength: 50,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

module.exports = mongoose.model("Tag", tagSchema);

