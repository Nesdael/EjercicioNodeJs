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
router.get('/', verifyToken, userController.getAll);

// GET /api/users/:id — detalle de un usuario, autenticado.
router.get('/:id', verifyToken, userController.getById);

// POST /api/users — creacion administrativa: solo un admin con token puede
// dar de alta usuarios (y elegir su rol).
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
router.post('/register',validateRequest(createSchemaUser), userController.create);

// PATCH /api/users/status/:id — activar/desactivar. Admin o team leader.
// La ruta lleva el segmento fijo 'status' para dejar claro que no es un update
// general del usuario, sino un cambio de estado concreto.
router.patch('/status/:id', verifyToken, checkRole("admin", "team leader"),userController.changeUser)

export default router;
