/**
 * =============================================================================
 * src/routes/user.routes.ts  —  RUTAS DE USUARIOS
 * =============================================================================
 * Muestra el ENCADENAMIENTO DE MIDDLEWARES: Express los ejecuta en orden y cada
 * uno decide si continua (next()) o corta la peticion con una respuesta.
 *
 *   verifyToken            -> ?hay un JWT valido?          (401 si no)
 *   checkRole("admin")     -> ?el rol tiene permiso?        (403 si no)
 *   validateRequest(schema)-> ?el body cumple el esquema?   (400 si no)
 *   controller             -> logica
 *
 * El orden no es negociable: checkRole necesita el req.user que deja
 * verifyToken, y no tiene sentido validar el body de alguien sin permiso.
 * =============================================================================
 */

import express  from 'express';
import * as userController from '../controllers/user.controller.js'
import { validateRequest } from '../middlewares/validateRequest.js';
import { createSchemaUser } from '../dto/user.schema.js';
import { checkRole, verifyToken } from '../middlewares/verifyToken.js';

const router = express.Router();

// GET /api/users — cualquier usuario autenticado puede listar.
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Consultar todos los usuarios
 *     tags:
 *       - Usuario
 *     responses:
 *       200:
 *         description: Listado de todos los usuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                   first_name:
 *                     type: string
 *                     example: Ana
 *                   last_name:
 *                     type: string
 *                     example: Gomez
 *                   email:
 *                     type: string
 *                     example: ana.gomez@riwi.co
 *                   phone:
 *                     type: string
 *                     example: 3001234567
 *                   birth_date:
 *                     type: string
 *                     format: date
 *                     example: 1995-04-12
 *                   is_active:
 *                     type: boolean
 *                     example: true
 *                   Identification:
 *                     type: object
 *                     properties:
 *                       number:
 *                         type: string
 *                         example: 1023456789
 *                       TypeIdentification:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: cedula de ciudadania
 *                   AddressUser:
 *                     type: object
 *                     properties:
 *                       address:
 *                         type: string
 *                         example: calle 16 # 55-129
 *                       City:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: Medellin
 *                           code_name:
 *                             type: string
 *                             example: "05001"
 *                   Role:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         enum:
 *                           - admin
 *                           - team leader
 *                           - coder
 *                         example: coder
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', userController.getAll);

// GET /api/users/:id — detalle de un usuario, autenticado.
/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Consultar un usuario por id
 *     tags:
 *       - Usuario
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del usuario
 *     responses:
 *       200:
 *         description: Usuario encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                 first_name:
 *                   type: string
 *                   example: Ana
 *                 last_name:
 *                   type: string
 *                   example: Gomez
 *                 email:
 *                   type: string
 *                   example: ana.gomez@riwi.co
 *                 phone:
 *                   type: string
 *                   example: 3001234567
 *                 birth_date:
 *                   type: string
 *                   format: date
 *                   example: 1995-04-12
 *                 is_active:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', verifyToken, userController.getById);

// POST /api/users — creacion administrativa: solo un admin con token puede
// dar de alta usuarios (y elegir su rol).
/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Crear un usuario (solo admin)
 *     tags:
 *       - Usuario
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: Usuario creado con exito
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Usarios creado con exito
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                     first_name:
 *                       type: string
 *                       example: Ana
 *                     email:
 *                       type: string
 *                       example: ana.gomez@riwi.co
 *       400:
 *         description: Datos invalidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Datos invalidos
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       campo:
 *                         type: string
 *                         example: email
 *                       mensaje:
 *                         type: string
 *                         example: El correo no tiene un formato valido
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 *       409:
 *         description: El email o la identificacion ya existen
 */
router.post('/', verifyToken, checkRole("admin"),validateRequest(createSchemaUser),userController.create);

// POST /api/users/register — AUTORREGISTRO PUBLICO. Sin token ni rol: es la
// puerta de entrada para quien todavia no tiene cuenta (no podria autenticarse).
// Apunta al mismo controlador que la ruta de arriba, y valida con el mismo DTO.
//
// OJO CON LA SEGURIDAD: como usa createSchemaUser, el body incluye `role_id`.
// Eso significa que cualquiera puede registrarse eligiendo su propio rol,
// incluido 'admin' — solo necesita el UUID que devuelve GET /api/roles, que es
// publico. Es una escalada de privilegios.
// Para cerrarla hay dos caminos:
//   1. Un DTO aparte sin `role_id` (ej. registerSchemaUser) y que el servicio
//      asigne siempre el rol 'coder' por defecto.
//   2. Que el controlador ignore el role_id recibido y fuerce el rol basico.
/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Autorregistro publico de usuario
 *     description: No exige token. Advertencia, acepta role_id en el body, por lo que cualquiera puede registrarse con rol admin.
 *     tags:
 *       - Usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: Usuario creado con exito
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Usarios creado con exito
 *       400:
 *         description: Datos invalidos
 *       409:
 *         description: El email o la identificacion ya existen
 */
router.post('/register',validateRequest(createSchemaUser), userController.create);

// PATCH /api/users/status/:id — activar/desactivar. Admin o team leader.
// La ruta lleva el segmento fijo 'status' para dejar claro que no es un update
// general del usuario, sino un cambio de estado concreto.
/**
 * @swagger
 * /api/users/status/{id}:
 *   patch:
 *     summary: Activar o desactivar un usuario (admin o team leader)
 *     description: Borrado logico. Invierte el campo is_active en vez de eliminar la fila.
 *     tags:
 *       - Usuario
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del usuario
 *     responses:
 *       200:
 *         description: Estado actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Status updated
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                     is_active:
 *                       type: boolean
 *                       example: false
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 *       404:
 *         description: Usuario no encontrado
 */
router.patch('/status/:id', verifyToken, checkRole("admin", "team leader"),userController.changeUser)

export default router;
