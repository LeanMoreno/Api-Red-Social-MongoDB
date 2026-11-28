const { invalidarPosts } = require("../utils/cache");

const METODOS_DE_LECTURA = ["GET", "HEAD", "OPTIONS"];

const invalidarCachePosts = (req, res, next) => {
  if (METODOS_DE_LECTURA.includes(req.method)) {
    return next();
  }

  const enviarJson = res.json.bind(res);
  res.json = (cuerpo) => {
    if (res.statusCode >= 400) {
      return enviarJson(cuerpo);
    }
    invalidarPosts().finally(() => enviarJson(cuerpo));
    return res;
  };

  next();
};

module.exports = invalidarCachePosts;
