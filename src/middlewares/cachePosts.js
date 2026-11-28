const { PREFIJO, cacheActiva, leer, guardar } = require("../utils/cache");

const cachePosts = async (req, res, next) => {
  if (!cacheActiva()) {
    res.set("X-Cache", "BYPASS");
    return next();
  }

  const clave = req.params.id
    ? `${PREFIJO}detalle:${req.params.id.toLowerCase()}`
    : `${PREFIJO}lista`;

  const guardado = await leer(clave);

  if (guardado !== null) {
    res.set("X-Cache", "HIT");
    return res.status(200).type("application/json").send(guardado);
  }

  res.set("X-Cache", "MISS");

  const enviarJson = res.json.bind(res);
  res.json = (cuerpo) => {
    if (res.statusCode === 200) {
      guardar(clave, JSON.stringify(cuerpo));
    }
    return enviarJson(cuerpo);
  };

  next();
};

module.exports = cachePosts;
