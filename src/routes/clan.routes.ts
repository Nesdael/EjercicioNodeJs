/**
 * =============================================================================
 * src/routes/clan.routes.ts  —  RUTAS DE CLANES
 * =============================================================================
 *   GET    /api/clans        lista
 *   GET    /api/clans/:id    detalle
 *   POST   /api/clans        crear
 *   PATCH  /api/clans/:id    actualizar parcialmente
 *
 * Cadena de middlewares (mismo patron que user.routes.ts):
 *   verifyToken            -> ?hay un JWT valido?          (401 si no)
 *   checkRole(...)         -> ?el rol tiene permiso?       (403 si no)
 *   validateRequest(...)   -> ?el body cumple el esquema?  (400 si no)
 *   controller             -> logica
 *
 * Las lecturas solo exigen estar autenticado; las escrituras exigen ademas rol.
 * =============================================================================
 */

import express from 'express';
import * as clanController from '../controllers/clan.controller.js'
import { validateRequest } from '../middlewares/validateRequest.js';
import { createSchemaClan } from '../dto/clan.schema.js';
import { checkRole, verifyToken } from '../middlewares/verifyToken.js';

const router = express.Router();

router.get('/', verifyToken, clanController.getAll);
router.get('/:id', verifyToken, clanController.getById);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
// Mientras el parentesis siga vacio, este endpoint respondera 403 SIEMPRE:
// con `Roles = []`, ningun rol puede estar incluido en la lista.
router.post('/', verifyToken, checkRole(), validateRequest(createSchemaClan), clanController.create);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
router.patch('/:id', verifyToken, checkRole(), validateRequest(createSchemaClan.partial()), clanController.update);

export default router;
