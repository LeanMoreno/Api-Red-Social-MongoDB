const { createClient } = require("redis");

let cliente = null;

const conectarRedis = () => {
  const url = process.env.REDIS_URL;

  if (!url) {
    console.log("Cache desactivada: falta la variable de entorno REDIS_URL");
    return;
  }

  let avisoMostrado = false;

  cliente = createClient({
    url,
    RESP: 2,
    disableOfflineQueue: true,
    socket: {
      connectTimeout: 3000,
      reconnectStrategy: (intentos) => Math.min(intentos * 500, 5000),
    },
  });

  cliente.on("error", (error) => {
    if (!avisoMostrado) {
      avisoMostrado = true;
      console.warn(
        "Redis no disponible, la API sigue sin cache:",
        error.message,
      );
    }
  });

  cliente.on("ready", () => {
    avisoMostrado = false;
    console.log("Conexion establecida con Redis");
  });

  cliente.connect().catch(() => {});
};

const obtenerCliente = () => (cliente && cliente.isReady ? cliente : null);

module.exports = { conectarRedis, obtenerCliente };
