const express = require("express");
const dotenv = require("dotenv");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const path = require("path");
const fs = require("fs");

dotenv.config();

const conectarDB = require("./config/db");
const { conectarRedis } = require("./config/redis");
const invalidarCachePosts = require("./middlewares/invalidarCachePosts");
const manejarErrores = require("./middlewares/manejarErrores");

const routerUsuarios = require("./routes/userRoutes");
const routerPosts = require("./routes/postRoutes");
const routerComentarios = require("./routes/commentRoutes");
const routerComentariosPost = require("./routes/postCommentRoutes");
const routerTags = require("./routes/tagRoutes");
const routerTagsPost = require("./routes/postTagRoutes");
const routerPostImages = require("./routes/postImagesRoutes");

const app = express();

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(invalidarCachePosts);

const swaggerDocument = YAML.load(path.join(__dirname, "docs", "swagger.yaml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use("/posts/:id/comentarios", routerComentariosPost);
app.use("/posts/:id/tags", routerTagsPost);
app.use("/posts/image", routerPostImages);
app.use("/posts", routerPosts);
app.use("/usuarios", routerUsuarios);
app.use("/comentarios", routerComentarios);
app.use("/tags", routerTags);
app.use("/uploads", express.static(uploadsDir));

app.use((req, res) => {
  res.status(404).json({ message: "Ruta no encontrada." });
});

app.use(manejarErrores);

const iniciar = async () => {
  try {
    await conectarDB();
    conectarRedis();
    app.listen(PORT, () => {
      console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("No se pudo conectar con MongoDB:", error.message);
    process.exit(1);
  }
};

iniciar();

module.exports = app;
