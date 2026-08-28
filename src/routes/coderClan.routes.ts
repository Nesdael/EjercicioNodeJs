/**
 * =============================================================================
 * src/routes/coderClan.routes.ts  —  RUTAS DE ASIGNACIONES CODER-CLAN
 * =============================================================================
 * Montadas en index.routes.ts bajo el prefijo /api/coderclans:
 *   GET    /api/coderclans        lista de asignaciones
 *   GET    /api/coderclans/:id    detalle
 *   POST   /api/coderclans        asignar un coder a un clan
 *   PATCH  /api/coderclans/:id    cerrar la asignacion activa
 *
 * Misma cadena de middlewares que clan.routes.ts: lectura solo con token,
 * escritura con token + rol.
 * =============================================================================
 */

import express from 'express';
import * as coderClanController from '../controllers/coderClan.controller.js'
import { validateRequest } from '../middlewares/validateRequest.js';
import { closeSchemaCoderClan, createSchemaCoderClan } from '../dto/coderClan.shema.js';
import { checkRole, verifyToken } from '../middlewares/verifyToken.js';


const router = express.Router();

router.get('/', verifyToken, coderClanController.getAll);
router.get('/:id', verifyToken, coderClanController.getById);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
// Mientras el parentesis siga vacio, este endpoint respondera 403 SIEMPRE.
router.post('/', verifyToken, checkRole(), validateRequest(createSchemaCoderClan), coderClanController.create);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
//
// PENDIENTE APARTE (BUGS.md #8): el parametro se llama ':id' pero el controlador
// lee `req.params.coder_id`, que llega undefined. Hay que unificar los dos:
// cambiar la ruta a '/:coder_id', o que el controlador lea req.params.id.
router.patch('/:coder_id', verifyToken, checkRole(), validateRequest(closeSchemaCoderClan), coderClanController.close);

export default router;
