const { Tag } = require("../models");

const buscarTagPorId = async (req, res, next) => {
  try {
    const id = req.params.tagId || req.params.id;

    const tag = await Tag.findById(id).select("_id nombre createdAt updatedAt");

    if (!tag) {
      return res.status(404).json({
        message: "Tag no encontrado",
      });
    }

    req.tag = tag;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = buscarTagPorId;