# API Riwi — Gestión de Clanes

API REST para administrar la operación académica de Riwi: usuarios (admins, team leaders y coders), sedes, salones, jornadas y la asignación de coders a clanes con historial.

Construida con **Node.js + TypeScript + Express 5 + Sequelize + PostgreSQL**, con autenticación **JWT**, validación con **Zod** y control de esquema mediante **migraciones y seeders versionados (Umzug)**.

---

## Tabla de contenido

- [Stack](#stack)
- [Arquitectura](#arquitectura)
- [Modelo de datos](#modelo-de-datos)
- [Reglas de negocio](#reglas-de-negocio)
- [Instalación](#instalación)
- [Scripts](#scripts)
- [Autenticación](#autenticación)
- [Endpoints](#endpoints)
- [Ejemplos de uso](#ejemplos-de-uso)
- [Códigos de respuesta](#códigos-de-respuesta)
- [Estado del proyecto](#estado-del-proyecto)

---

## Stack

| Categoría | Tecnología |
|---|---|
| Runtime | Node.js (ESM, `"type": "module"`) |
| Lenguaje | TypeScript en modo `strict` |
| Ejecución en desarrollo | `tsx watch` (sin paso de compilación) |
| Framework HTTP | Express 5 |
| ORM | Sequelize 6 |
| Base de datos | PostgreSQL 16 (vía Docker) |
| Migraciones y seeders | Umzug 3 |
| Validación | Zod 4 |
| Autenticación | jsonwebtoken (JWT) |
| Hash de contraseñas | bcrypt |

---

## Arquitectura

El proyecto sigue una separación por capas. Cada petición atraviesa este camino:

```
Cliente HTTP
    │
    ▼
routes/          Define el endpoint y encadena los middlewares
    │
    ├─ verifyToken       ¿hay un JWT válido?          → 401
    ├─ checkRole         ¿el rol tiene permiso?       → 403
    └─ validateRequest   ¿el body cumple el esquema?  → 400
    │
    ▼
controllers/     Traduce HTTP ↔ negocio. Elige el código de estado.
    │
    ▼
services/        Reglas de negocio. No conoce req ni res.
    │
    ▼
models/          Definición de tablas, hooks y asociaciones (Sequelize)
    │
    ▼
PostgreSQL       Integridad final: FK, UNIQUE, índices parciales
```

### Estructura de carpetas

```
src/
├── app.ts                  Configuración de Express (middlewares + router)
├── server.ts               Arranque: conecta a la BD y levanta el servidor
│
├── config/
│   ├── db.ts               Instancia única de Sequelize (singleton)
│   ├── migrator.ts         Motor de migraciones (Umzug)
│   ├── migrate-up.ts       Script: aplicar migraciones
│   ├── migrate-reverse.ts  Script: revertir la última migración
│   ├── seeders.ts          Motor de seeders (Umzug)
│   ├── seeders-up.ts       Script: cargar datos iniciales
│   └── seeders-down.ts     Script: revertir datos iniciales
│
├── migrations/             12 migraciones numeradas (el orden importa: FKs)
├── seeders/                7 seeders con los datos maestros
│
├── models/                 11 modelos de Sequelize + associations.ts
├── dto/                    Esquemas de validación con Zod
├── middlewares/            validateRequest (Zod) y verifyToken/checkRole (JWT)
├── services/               Lógica de negocio (auth, user, clan, coderClan)
├── controllers/            Adaptadores HTTP
└── routes/                 Definición de endpoints + index.routes.ts
```

### Por qué esta separación

- **Los servicios no conocen Express.** Reciben datos y devuelven datos o lanzan errores. Eso los hace testeables sin levantar un servidor y reutilizables desde un cron o un script.
- **Los controladores no consultan la base de datos.** Solo deciden qué código HTTP corresponde a cada resultado o error.
- **Las validaciones están repartidas por responsabilidad:** Zod valida la *forma* del dato, el servicio valida la *regla de negocio*, y PostgreSQL garantiza la *integridad*. Nada crítico depende de una sola capa.

---

## Modelo de datos

```
                          ┌──────────────┐
                          │    Cities    │  catálogo (código DANE)
                          └──────┬───────┘
                    ┌────────────┴────────────┐
                    ▼                         ▼
           ┌────────────────┐         ┌──────────────┐
           │  AddressUsers  │         │   Campuses   │  sedes
           └────────┬───────┘         └──────┬───────┘
                    │                        ▼
                    │                 ┌──────────────┐
                    │                 │    Rooms     │  salones
                    │                 └──────┬───────┘
                    │ 1:1                    │
                    ▼                        │
┌──────────┐  ┌──────────────┐               │
│  Roles   │─▶│    Users     │               │
└──────────┘  └───┬──────┬───┘               │
                  │ 1:1  │                   │
                  ▼      │                   │
   ┌────────────────────┐│                   │
   │  Identifications   ││                   │
   └─────────┬──────────┘│                   │
             ▼           │                   │
  ┌──────────────────────┐│                  │
  │ TypeIdentifications  ││ tl_id            │
  └──────────────────────┘│                  │
                          ▼                  ▼
                       ┌─────────────────────────┐      ┌─────────────┐
                       │         Clans           │◀─────│  Schedules  │
                       └───────────┬─────────────┘      └─────────────┘
                                   │                    ┌─────────────┐
                                   │              ◀─────│ TypeRoutes  │
                                   ▼                    └─────────────┘
                       ┌─────────────────────────┐
                       │       CoderClans        │  historial coder ↔ clan
                       └─────────────────────────┘
                                   ▲
                                   └── coder_id → Users
```

### Tablas

| Tabla | Tipo | Descripción |
|---|---|---|
| `Roles` | catálogo | `admin`, `team leader`, `coder` |
| `TypeIdentifications` | catálogo | 8 tipos de documento (CC, TI, CE, PA, PEP, PPT, RC, NIT) |
| `Cities` | catálogo | 30 ciudades con código DANE |
| `Schedules` | catálogo | Jornadas `am` (06:00–12:59:59) y `pm` (13:00–21:00) |
| `TypeRoutes` | catálogo | Rutas `basica` y `avanzada` |
| `Identifications` | operativa | Documento de un usuario (tipo + número único) |
| `AddressUsers` | operativa | Dirección de un usuario (ciudad + texto) |
| `Campuses` | operativa | Sedes físicas |
| `Rooms` | operativa | Salones por sede, con capacidad |
| `Users` | operativa | Tabla central; el rol distingue admin / TL / coder |
| `Clans` | operativa | Grupo: ruta + team leader + salón + jornada |
| `CoderClans` | operativa | Historial de asignaciones coder ↔ clan |

Todas las llaves primarias son **UUID v4**, no enteros autoincrementales. Esto evita exponer el volumen de datos y facilita fusionar registros de distintos orígenes.

Solo `Users` tiene `createdAt` / `updatedAt`; el resto usa `timestamps: false`.

---

## Reglas de negocio

Las que **garantiza PostgreSQL** (imposibles de saltarse, incluso con SQL directo):

| Regla | Cómo se implementa |
|---|---|
| Un email no se repite | `UNIQUE` en `Users.email` |
| Un documento no se repite | `UNIQUE` en `Identifications.number` |
| Un usuario tiene un solo documento y una sola dirección | `UNIQUE` en las FK `identification_id` y `address_user_id` |
| No hay dos clanes con el mismo nombre | `UNIQUE` en `Clans.name` |
| Un team leader lidera como máximo un clan | `UNIQUE` en `Clans.tl_id` |
| Un salón no puede tener dos clanes en la misma jornada | Índice único compuesto `(room_id, schedule_id)` |
| Dos salones de la misma sede no pueden llamarse igual | Índice único compuesto `(campus_id, name)` |
| **Un coder solo puede estar activo en un clan a la vez** | Índice único **parcial**: `UNIQUE (coder_id) WHERE end_date IS NULL` |

El índice parcial es la pieza más interesante del diseño: permite que un coder acumule todas las asignaciones históricas que quiera, pero nunca dos abiertas al mismo tiempo. La regla la hace cumplir el motor, no el código.

Las que **valida la capa de servicios** (no se pueden expresar en el esquema):

- El usuario asignado como `tl_id` de un clan debe existir y tener rol `team leader` → `clan.services.ts`
- El usuario asignado a un `CoderClan` debe existir y tener rol `coder` → `coderClan.services.ts`

Ambas lanzan un `BusinessError` propio, que el controlador traduce a **400** (dato incorrecto del cliente) y no a 500 (fallo del servidor).

### Otras decisiones de diseño

- **Borrado lógico.** Los usuarios no se eliminan: `PATCH /api/users/status/:id` alterna `is_active`. Un `DELETE` real rompería las FK de `Clans` y `CoderClans` y borraría el historial.
- **Contraseñas hasheadas en el modelo.** El hook `beforeCreate` de `User` aplica bcrypt (10 rondas). Al vivir en el modelo, es imposible que una ruta nueva se olvide de hashear.
- **Normalización a minúsculas.** Hooks `beforeCreate`/`beforeUpdate` en emails, nombres de clan y catálogos. Sin esto, `UNIQUE` dejaría pasar `Alpha` y `alpha` como valores distintos.
- **Migraciones, no `sync()`.** La línea `db.sync({alter: true})` está comentada a propósito en `server.ts`: el esquema se controla con migraciones versionadas.

---

## Instalación

### Requisitos

- Node.js 20 o superior
- Docker y Docker Compose (o un PostgreSQL 16 local)

### Pasos

**1. Instalar dependencias**

```bash
npm install
```

**2. Levantar PostgreSQL**

```bash
docker compose up -d
```

Esto arranca un contenedor `apiriwi` con PostgreSQL 16 en el puerto `5432`, base de datos `apiriwi`, usuario `admin`, contraseña `admin123`, y un volumen persistente `postgres_apiriwi`.

**3. Configurar variables de entorno**

Crear un archivo `.env` en la raíz:

```env
PORT=3000

DATABASE_HOST=localhost
DATABASE_USER=admin
DATABASE_PASSWORD=admin123
DATABASE_NAME=apiriwi

JWT_SECRET=cambia_esto_por_una_cadena_larga_y_aleatoria
```

> `.env` está en `.gitignore` y no debe subirse al repositorio. En producción, `JWT_SECRET` tiene que ser una cadena larga y aleatoria: cualquiera que la conozca puede falsificar tokens.

**4. Crear el esquema**

```bash
npm run migrate
```

**5. Cargar los datos maestros**

```bash
npm run seed
```

Inserta roles, tipos de documento, 30 ciudades, jornadas, tipos de ruta, 2 sedes y 8 salones. Sin este paso no se puede crear ningún usuario, porque `role_id` es obligatorio.

**6. Arrancar la API**

```bash
npm run dev
```

Salida esperada:

```
DB online
Server running...
```

La API queda en `http://localhost:3000/api`, y la documentación interactiva en:

```
http://localhost:3000/api/docs
```

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca en modo desarrollo con recarga automática (`tsx watch`) |
| `npm run migrate` | Aplica todas las migraciones pendientes |
| `npm run migrate:reverse` | Revierte **la última** migración aplicada |
| `npm run seed` | Ejecuta los seeders pendientes |
| `npm run seed:down` | Revierte el último seeder |

Umzug lleva el control en dos tablas: `migrations` y `SequelizeData`. Por eso los comandos son idempotentes — ejecutarlos dos veces no duplica nada.

### Reiniciar la base de datos desde cero

```bash
docker compose down -v    # -v elimina también el volumen de datos
docker compose up -d
npm run migrate
npm run seed
```

---

## Autenticación

La API usa **JWT (JSON Web Token)** con caducidad de 2 horas.

**1. Obtener el token**

```http
POST /api/login
Content-Type: application/json

{ "email": "admin@riwi.co", "password": "Admin123*" }
```

Respuesta:

```json
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

**2. Enviarlo en las peticiones protegidas**

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

El payload del token contiene `{ id, role }`. Guardar el nombre del rol ahí evita una consulta a la base de datos en cada petición.

> El payload de un JWT viaja en base64, **no cifrado**: cualquiera puede leerlo. Lo que garantiza la firma es que nadie pueda *modificarlo*. Por eso nunca debe incluir contraseñas ni datos sensibles.

### Middlewares de seguridad

| Middleware | Responde | Función |
|---|---|---|
| `verifyToken` | 401 | Autenticación: valida firma y vigencia del token |
| `checkRole(...roles)` | 403 | Autorización: comprueba que el rol esté permitido |

Se encadenan en ese orden, siempre antes del controlador.

---

## Documentación Swagger

Con el servidor corriendo, abre **http://localhost:3000/api/docs**. Están los 24 endpoints con lo que recibe y devuelve cada uno, y se pueden **probar desde el navegador** sin Postman.

### Cómo autenticarte

1. Despliega `POST /api/login` → **Try it out** → **Execute**
2. Copia el `token` de la respuesta
3. Botón **Authorize** (arriba a la derecha) → pega el token → **Authorize**
4. Ya puedes ejecutar los endpoints con candado 🔒

> En el campo de Authorize se pega **solo el token**, sin escribir `Bearer` delante. Eso lo agrega Swagger.

### Cómo está montado

| Pieza | Dónde | Qué hace |
|---|---|---|
| `swagger-jsdoc` | `src/config/swagger.ts` | Lee los comentarios `@openapi` de las rutas y genera la especificación |
| `swagger-ui-express` | `src/app.ts` | Sirve esa especificación como página web en `/api/docs` |

Las definiciones globales —19 esquemas, 6 respuestas de error reutilizables y el esquema de seguridad `bearerAuth`— viven en `src/config/swagger.ts`. Cada endpoint se documenta en un bloque de comentario encima de su `router.get/post/...`, y referencia esas definiciones con `$ref` en lugar de repetirlas.

### Al agregar un endpoint

1. Copia un bloque `@openapi` de una ruta parecida y ajusta URL, método y `tags`
2. Si la entidad es nueva, agrega su esquema en `components.schemas` de `swagger.ts`
3. Si necesita token, no olvides `security: - bearerAuth: []`

**El contenido de esas anotaciones es YAML**, así que la indentación manda: 2 espacios por nivel y nunca tabulaciones. Un detalle que muerde: no escribas `clave: valor` dentro de un texto libre (ni entre comillas invertidas), porque YAML lo interpreta como un mapa anidado y descarta el bloque entero.

### Importar a Postman

`http://localhost:3000/api/docs.json` devuelve la especificación cruda. En Postman: **Import → Link**, pega esa URL y te arma la colección completa.

### Si un endpoint no aparece

| Síntoma | Causa |
|---|---|
| No sale en la página | Indentación del YAML mal, o un `: ` dentro de un texto libre |
| Sale sin candado | Falta `security: - bearerAuth: []` |
| El `$ref` no resuelve | El nombre no coincide con el de `components.schemas` |
| Cambié la ruta y muestra la vieja | La anotación no se actualiza sola, hay que editarla |

---

## Endpoints

Todos cuelgan del prefijo **`/api`**.

### Autenticación

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/login` | — | Devuelve un JWT |

### Usuarios

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/users` | Token | Lista usuarios con documento, dirección y rol |
| `GET` | `/api/users/:id` | Token | Detalle de un usuario |
| `POST` | `/api/users` | Token + `admin` | Crea usuario, documento y dirección en una transacción |
| `PATCH` | `/api/users/status/:id` | Token + `admin` \| `team leader` | Activa/desactiva (borrado lógico) |

La contraseña nunca se devuelve en ninguna respuesta.

### Clanes

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/clans` | Token | Lista con ruta, team leader, salón + sede y jornada |
| `GET` | `/api/clans/:id` | Token | Detalle |
| `POST` | `/api/clans` | Token + rol | Crea un clan (valida que el TL tenga ese rol) |
| `PATCH` | `/api/clans/:id` | Token + rol | Actualización parcial |

> ⚠️ Los `checkRole()` de escritura están con el paréntesis vacío, así que responden 403 hasta que se definan los roles permitidos.

### Sedes

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/campuses` | — | Lista de sedes |
| `GET` | `/api/campuses/:id` | — | Detalle |
| `POST` | `/api/campuses` | — | Crea una sede |

### Catálogos (solo lectura)

| Método | Ruta | Devuelve |
|---|---|---|
| `GET` | `/api/roles` | Los 3 roles con su UUID |
| `GET` | `/api/cities` | 30 ciudades con código DANE |
| `GET` | `/api/cities/:id` | Una ciudad |
| `GET` | `/api/rooms` | Todos los salones |
| `GET` | `/api/schedules` | Jornadas am / pm |
| `GET` | `/api/type-identifications` | Los 8 tipos de documento |
| `GET` | `/api/type-routes` | Rutas basica / avanzada |

Estos endpoints son los que permiten al frontend obtener los UUID necesarios para armar los formularios: como los ids se generan aleatoriamente en los seeders, no se pueden conocer de antemano.

### Asignaciones coder ↔ clan

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/coderclans` | Token | Lista de asignaciones |
| `GET` | `/api/coderclans/:id` | Token | Detalle |
| `POST` | `/api/coderclans` | Token + rol | Asigna un coder a un clan |
| `PATCH` | `/api/coderclans/:id` | Token + rol | Cierra la asignación activa |

> ⚠️ El `PATCH` responde 404 siempre: la ruta declara `:id` pero el controlador lee `req.params.coder_id`. Ver [BUGS.md](./BUGS.md) #8.

---

## Ejemplos de uso

### Flujo completo: del login a la creación de un clan

**1. Login**

```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@riwi.co","password":"Admin123*"}'
```

**2. Consultar los UUID de los catálogos**

```bash
curl http://localhost:3000/api/roles
curl http://localhost:3000/api/cities
curl http://localhost:3000/api/type-identifications
```

**3. Crear un usuario con rol team leader**

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "first_name": "Ana",
    "last_name": "Gomez",
    "email": "ana.gomez@riwi.co",
    "password": "Riwi2026*",
    "phone": "3001234567",
    "birth_date": "1995-04-12",
    "role_id": "<UUID del rol team leader>",
    "type_identification_id": "<UUID de cedula de ciudadania>",
    "identification_number": "1023456789",
    "city_id": "<UUID de Medellin>",
    "address": "calle 16 # 55-129"
  }'
```

El body mezcla campos de tres tablas a propósito: el servicio los reparte entre `Identifications`, `AddressUsers` y `Users` dentro de una sola transacción.

**Requisitos de la contraseña:** 8 a 32 caracteres, con al menos una minúscula, una mayúscula, un número y un carácter especial.

**4. Crear un clan**

```bash
curl -X POST http://localhost:3000/api/clans \
  -H "Content-Type: application/json" \
  -d '{
    "name": "alpha",
    "type_route_id": "<UUID de basica>",
    "tl_id": "<UUID de Ana>",
    "room_id": "<UUID del salon>",
    "schedule_id": "<UUID de la jornada am>"
  }'
```

Respuesta de `GET /api/clans` — los UUID se reemplazan por datos legibles:

```json
[
  {
    "id": "3f8c...",
    "name": "alpha",
    "ruta": { "name": "basica" },
    "tl": { "first_name": "Ana", "last_name": "Gomez" },
    "Room": { "name": "1", "Campus": { "name": "riwi medellin" } },
    "Schedule": { "name": "am", "start_time": "06:00:00", "end_time": "12:59:59" }
  }
]
```

### Ejemplo de error de validación

`POST /api/users` con una contraseña débil devuelve **400** con todos los fallos de una vez:

```json
{
  "message": "Datos invalidos",
  "errors": [
    { "campo": "password", "mensaje": "Debe incluir al menos una mayuscula" },
    { "campo": "password", "mensaje": "Debe incluir al menos un caracter especial" },
    { "campo": "email", "mensaje": "El correo no tiene un formato valido" }
  ]
}
```

---

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| `200 OK` | Lectura o actualización correcta |
| `201 Created` | Recurso creado |
| `400 Bad Request` | Datos inválidos (Zod) o regla de negocio incumplida (`BusinessError`) |
| `401 Unauthorized` | Credenciales incorrectas, token ausente, inválido o expirado |
| `403 Forbidden` | Token válido pero el rol no tiene permiso |
| `404 Not Found` | El recurso no existe |
| `409 Conflict` | Choca con un `UNIQUE`: email o documento repetido, nombre de clan ya usado, TL que ya lidera otro clan, salón ocupado en esa jornada, o coder ya asignado |
| `500 Internal Server Error` | Fallo inesperado |

---

## Estado del proyecto

**Funcionando:**

- Autenticación JWT con roles
- CRUD de usuarios con transacción de 3 tablas y borrado lógico
- CRUD de clanes con validación del rol de team leader
- Catálogos completos con datos precargados
- 12 migraciones y 7 seeders reversibles
- Restricciones de integridad completas, incluido el índice único parcial

**Pendiente:**

- Alinear el parámetro de `PATCH /api/coderclans/:id` con el `req.params.coder_id` que lee el controlador — hoy ese endpoint responde 404 siempre
- Completar los `checkRole()` de clanes y asignaciones, que están con el paréntesis vacío (y por eso devuelven 403)
- Proteger con token la escritura de sedes (`POST /api/campuses`)
- Añadir CORS, un manejador de errores global y los scripts de `build` / `start`
- Tests

El detalle completo, con severidad, archivo y solución propuesta para cada punto, está en **[BUGS.md](./BUGS.md)**.

---

## Documentación del código

Todos los archivos de `src/` llevan una cabecera que explica el rol del archivo dentro de la arquitectura, más comentarios en línea sobre las decisiones no evidentes: hooks, transacciones, índices parciales, alias de asociaciones y manejo de errores por tipo.
