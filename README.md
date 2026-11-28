# Anti-Social Net API (MongoDB + Redis)

API REST para el backend de una red social donde los usuarios pueden crear publicaciones con imágenes y etiquetas, comentar publicaciones, seguir a otros usuarios y consultar contenido cacheado en Redis.

## Características principales

- **Gestión de usuarios y seguimiento**: CRUD completo de usuarios (`nickName` único) y relaciones de seguimiento (`following` / `followers`) con validaciones para evitar auto-seguimiento.
- **Publicaciones con imágenes embebidas**: Cada publicación tiene una descripción obligatoria y admite múltiples imágenes por URL externa o subida física (`multipart/form-data` con Multer).
- **Comentarios con visibilidad dinámica**: Los comentarios con más de `MONTHS_TO_HIDE_COMMENTS` meses de antigüedad (6 por defecto) se ocultan dinámicamente mediante el atributo virtual `visible` de Mongoose, sin persistir ese estado en la base.
- **Etiquetas (Tags)**: Asociación muchos a muchos entre publicaciones y etiquetas globales reutilizables.
- **Integridad referencial y limpieza en cascada**: Implementada en la capa de aplicación (middlewares y controladores) para validar referencias previas y limpiar comentarios, archivos físicos en `uploads/` y referencias en seguidores/seguidos o tags al eliminar entidades.
- **Caché con Redis (cache-aside)**: Cacheo de lecturas costosas (`GET /posts` y `GET /posts/:id`) con TTL configurable e invalidación automática ante escrituras, con degradación elegante si Redis no está disponible.
- **Validación y documentación**: Validación de entrada con Joi en middlewares, manejo centralizado de errores, especificación OpenAPI/Swagger en `/api-docs` y colección de pruebas en Postman.

## Stack tecnológico

- **Runtime & Framework**: Node.js (18+), Express 5
- **Base de datos**: MongoDB 8.0 con Mongoose
- **Caché**: Redis 7.4 (`redis`)
- **Validación**: Joi
- **Carga de archivos**: Multer
- **Documentación**: Swagger UI Express + YAML (`yamljs`)
- **Infraestructura local**: Docker Compose (MongoDB, Mongo Express y Redis)

---

## Cómo levantarlo

Requisitos previos: Node.js 18 o superior, npm y Docker.

1. Instalá las dependencias:

```bash
npm install
```

2. Copiá el archivo de variables de entorno (en Windows: `copy .env.example .env`):

```bash
cp .env.example .env
```

3. Levantá MongoDB, Mongo Express y Redis con Docker Compose:

```bash
docker compose up -d
```

> Redis es opcional: si no está disponible, la API desactiva la caché automáticamente y continúa operando directamente contra MongoDB. Si no usás Docker, podés apuntar `MONGODB_URI` y `REDIS_URL` a tus instancias locales.

4. Levantá el servidor de desarrollo:

```bash
npm run dev
```

- API: `http://localhost:3000`
- Documentación interactiva Swagger: `http://localhost:3000/api-docs`
- Interfaz web de MongoDB (Mongo Express): `http://localhost:8081`

## Variables de entorno

| Variable | Para qué sirve | Por defecto |
|---|---|---|
| `PORT` | Puerto del servidor Express | `3000` |
| `MONGODB_URI` | Cadena de conexión a MongoDB | `mongodb://127.0.0.1:27017/red_antisocial` |
| `MONTHS_TO_HIDE_COMMENTS` | Meses de antigüedad tras los cuales un comentario deja de mostrarse | `6` |
| `REDIS_URL` | Cadena de conexión a Redis. Si falta o falla, la caché queda desactivada | `redis://127.0.0.1:6379` |
| `CACHE_TTL_SECONDS` | Segundos que una respuesta queda guardada en la caché | `60` |

---

## Modelo de Datos Documental

```mermaid
erDiagram
    USERS ||--o{ POSTS : "referencia (userId)"
    USERS ||--o{ COMMENTS : "referencia (userId)"
    POSTS ||--o{ COMMENTS : "referencia (postId)"
    POSTS ||--o{ TAGS : "referencia N:M (tags: [ObjectId])"
    POSTS ||--|{ POST_IMAGES : "subdocumentos embebidos (imagenes: [{ _id, url }])"
    USERS ||--o{ USERS : "referencia N:M (following / followers: [ObjectId])"

    USERS {
        ObjectId _id PK
        string nickName UK
        ObjectId[] following "Refs a User"
        ObjectId[] followers "Refs a User"
        date createdAt
        date updatedAt
    }

    POSTS {
        ObjectId _id PK
        string descripcion
        ObjectId userId FK "Ref: Users"
        PostImage[] imagenes "Subdocumentos embebidos"
        ObjectId[] tags FK "Array de Refs: Tags"
        date createdAt
        date updatedAt
    }

    POST_IMAGES {
        ObjectId _id PK
        string url
        date createdAt
    }

    COMMENTS {
        ObjectId _id PK
        string descripcion
        ObjectId userId FK "Ref: Users"
        ObjectId postId FK "Ref: Posts"
        boolean visible "Virtual"
        date createdAt
        date updatedAt
    }

    TAGS {
        ObjectId _id PK
        string nombre UK
        date createdAt
        date updatedAt
    }
```

### Decisiones de Modelado (Embebido vs. Referenciado)

#### 1. Imágenes de un Post (Embebidas)
- **Decisión:** Se modelan como **subdocumentos embebidos** dentro de la colección `posts` (`imagenes: [{ url, createdAt }]`).
- **Justificación:** Una publicación cuenta con una cantidad pequeña y acotada de imágenes (1 a 10). Embeberlas permite obtener el post y todas sus imágenes en una única lectura sin joins ni queries adicionales. Además, al eliminar un post, sus subdocumentos se destruyen atómicamente con el documento principal, manteniendo compatibilidad con las rutas `/posts/image`.

#### 2. Comentarios (Referenciados)
- **Decisión:** Se modelan en una colección independiente (`comments`), con referencias `postId` y `userId`.
- **Justificación:** A diferencia de las imágenes, los comentarios pueden crecer de manera ilimitada en el tiempo (relación 1:N no acotada). Embeberlos en el post podría acercarse al límite de 16 MB por documento en BSON. Además, referenciarlos facilita el ordenamiento, el filtrado por fecha (`createdAt`) y el cálculo del atributo virtual `visible`.

#### 3. Etiquetas / Tags (Referenciados N:M)
- **Decisión:** Los tags residen en su propia colección `tags` y cada post almacena un array de identificadores `tags: [ObjectId]`.
- **Justificación:** Los tags son entidades globales, reutilizables y consultables de forma independiente (por ejemplo, listar todos los tags o buscar todos los posts bajo un tag). Almacenar sus `ObjectId` en un arreglo del post aprovecha los índices multi-key de MongoDB sin necesitar colecciones intermedias.

#### 4. Seguidores y Seguidos (Referenciados N:M)
- **Decisión:** Se modelan dentro del documento `User` mediante dos arreglos de referencias: `following: [ObjectId]` y `followers: [ObjectId]`.
- **Justificación:** Evita una colección intermedia dedicada y permite verificar en memoria si un usuario ya sigue a otro, resolviendo listados con `.populate()` en una lectura directa, manteniendo consistencia en ambos documentos al seguir/dejar de seguir y limpiando referencias con `$pull` al eliminar usuarios.

#### 5. Integridad Referencial y Eliminación en Cascada
Dado que MongoDB **no** posee `ON DELETE CASCADE` nativo, la integridad referencial se garantiza en la capa de aplicación:
- Antes de crear un post, comentario o vincular un tag, los middlewares verifican la existencia previa de las entidades relacionadas (retornando `404` si no existen).
- Al eliminar un usuario: se eliminan sus comentarios, sus publicaciones (y en cascada los comentarios e imágenes físicas de esas publicaciones), y se limpian las referencias de seguidores/seguidos en los demás usuarios mediante `$pull`.
- Al eliminar un post: se eliminan automáticamente todos sus comentarios asociados en la colección `comments` y los archivos físicos locales de sus imágenes en `uploads/`. Las referencias en `post.tags` se destruyen junto con el documento del post, mientras que los documentos de la colección `tags` se conservan disponibles globalmente.
- Al eliminar un tag: se remueve su `ObjectId` del arreglo `tags` de todos los posts que lo referenciaban mediante `Post.updateMany({ tags: tag._id }, { $pull: { tags: tag._id } })`.

---

## Caché con Redis

La información de los posts se consulta con frecuencia y requiere componer usuario, tags, imágenes y comentarios. Para reducir carga sobre MongoDB se implementó una estrategia **cache-aside** con TTL e invalidación al escribir:

- **Qué se cachea:** `GET /posts` (clave `posts:lista`) y `GET /posts/:id` (clave `posts:detalle:<id>`).
- **Dónde actúa:** el middleware `cachePosts` se ejecuta en esas rutas después de validar el ID y antes del controlador.
- **Header `X-Cache`:** devuelve `HIT` si la respuesta provino de Redis, `MISS` si se consultó MongoDB y `BYPASS` si la caché está desactivada.
- **Vencimiento:** cada respuesta se almacena durante `CACHE_TTL_SECONDS` segundos (`60` por defecto).
- **Invalidación:** el middleware `invalidarCachePosts` observa las peticiones de escritura (`POST`, `PUT`, `PATCH` y `DELETE`) y, si finalizan correctamente, invalida las claves `posts:*` antes de responder, evitando datos obsoletos cuando cambian usuarios, tags, comentarios o imágenes.
- **Códigos cacheados:** solo se guardan respuestas `200`; los errores (`400`, `404`, `500`) nunca se cachean.
- **Tolerancia a fallos:** si `REDIS_URL` no está definida o Redis no responde, la caché se desactiva registrando un aviso en consola y la API sigue funcionando contra MongoDB, reactivándose automáticamente cuando Redis vuelve a estar disponible.

Para verificarlo con Redis activo:

```bash
curl -i http://localhost:3000/posts
curl -i http://localhost:3000/posts
```

El primer pedido responde `X-Cache: MISS` y el segundo `X-Cache: HIT`. Luego de crear, editar o eliminar un recurso, el siguiente `GET` vuelve a ser `MISS`.

---

## Endpoints de la API

| Recurso | Rutas | Descripción |
|---|---|---|
| **Usuarios** | `GET, POST /usuarios` · `GET, PUT, PATCH, DELETE /usuarios/:id` | CRUD completo de usuarios (`nickName` único). |
| **Posts** | `GET, POST /posts` · `GET, PUT, PATCH, DELETE /posts/:id` | CRUD de publicaciones con autor, tags, imágenes y comentarios filtrados. |
| **Imágenes** | `GET, POST /posts/image` · `GET, PUT, DELETE /posts/image/:id` | Gestión de imágenes por URL o subida física multipart con Multer. |
| **Comentarios** | `GET, POST /comentarios` · `GET, PUT, DELETE /comentarios/:id` · `GET /posts/:id/comentarios` | CRUD de comentarios y listado de comentarios visibles por post. |
| **Tags** | `GET, POST /tags` · `GET, PUT, DELETE /tags/:id` · `GET /tags/:id/posts` | CRUD de etiquetas y consulta de publicaciones por tag. |
| **Asociación de Tags** | `POST, DELETE /posts/:id/tags/:tagId` | Asocia o quita una etiqueta de una publicación. |
| **Seguidores** | `POST /usuarios/:id/seguir/:targetId` · `DELETE /usuarios/:id/dejar-de-seguir/:targetId` · `GET /usuarios/:id/seguidores` · `GET /usuarios/:id/seguidos` | Sistema de seguimiento entre usuarios. |

El detalle completo de parámetros, cuerpos de request y códigos de respuesta se encuentra en `http://localhost:3000/api-docs`.

---

## Colección de Pruebas (Postman)

En `src/docs/postman-pruebas.json` se incluye una colección en formato Postman v2.1 con casos de éxito y error organizados por módulo:

1. Importar `src/docs/postman-pruebas.json` en Postman.
2. Ejecutar primero la carpeta **Preparación** para inicializar las variables de colección y recursos base.
3. Ejecutar las carpetas de cada módulo.
