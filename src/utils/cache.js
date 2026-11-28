const { obtenerCliente } = require("../config/redis");

const PREFIJO = "posts:";

const ttlSegundos = () => {
  const ttl = Number(process.env.CACHE_TTL_SECONDS);
  return Number.isInteger(ttl) && ttl > 0 ? ttl : 60;
};

const cacheActiva = () => obtenerCliente() !== null;

const leer = async (clave) => {
  const cliente = obtenerCliente();
  if (!cliente) return null;
  try {
    return await cliente.get(clave);
  } catch (error) {
    return null;
  }
};

const guardar = async (clave, valor) => {
  const cliente = obtenerCliente();
  if (!cliente) return;
  try {
    await cliente.set(clave, valor, { EX: ttlSegundos() });
  } catch (error) {}
};

const invalidarPosts = async () => {
  const cliente = obtenerCliente();
  if (!cliente) return;
  try {
    const claves = [];
    for await (const lote of cliente.scanIterator({
      MATCH: `${PREFIJO}*`,
      COUNT: 100,
    })) {
      claves.push(...[].concat(lote));
    }
    if (claves.length > 0) {
      await cliente.del(claves);
    }
  } catch (error) {}
};

module.exports = { PREFIJO, cacheActiva, leer, guardar, invalidarPosts };
