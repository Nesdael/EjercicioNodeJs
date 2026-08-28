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

/**
 * @swagger
 * /api/coderclans:
 *   get:
 *     summary: Consultar todas las asignaciones coder-clan
 *     description: Incluye las activas (end_date en null) y las historicas.
 *     tags:
 *       - CoderClan
 *     responses:
 *       200:
 *         description: Listado de todas las asignaciones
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
 *                   start_date:
 *                     type: string
 *                     format: date
 *                     example: 2026-08-01
 *                   end_date:
 *                     type: string
 *                     format: date
 *                     nullable: true
 *                     example: null
 *                   Clan:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         example: alpha
 *                   coder:
 *                     type: object
 *                     properties:
 *                       first_name:
 *                         type: string
 *                         example: Luis
 *                       last_name:
 *                         type: string
 *                         example: Perez
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', coderClanController.getAll);
/**
 * @swagger
 * /api/coderclans/{id}:
 *   get:
 *     summary: Consultar una asignacion por id
 *     tags:
 *       - CoderClan
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la asignacion
 *     responses:
 *       200:
 *         description: Asignacion encontrada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                 start_date:
 *                   type: string
 *                   format: date
 *                   example: 2026-08-01
 *                 end_date:
 *                   type: string
 *                   format: date
 *                   nullable: true
 *                   example: null
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       404:
 *         description: Asignacion no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', verifyToken, coderClanController.getById);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
// Mientras el parentesis siga vacio, este endpoint respondera 403 SIEMPRE.
/**
 * @swagger
 * /api/coderclans:
 *   post:
 *     summary: Asignar un coder a un clan (solo admin)
 *     description: Valida que el usuario tenga rol coder. Un indice unico parcial impide que un coder tenga dos asignaciones activas.
 *     tags:
 *       - CoderClan
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CoderClan'
 *     responses:
 *       201:
 *         description: Coder asignado al clan
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Coder asignado al clan
 *                 coderClan:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                     start_date:
 *                       type: string
 *                       format: date
 *                       example: 2026-08-01
 *       400:
 *         description: Datos invalidos, o el usuario no existe o no tiene rol coder
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: El usuario asignado no tiene rol de coder
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 *       409:
 *         description: El coder ya esta asignado en otro clan
 */
router.post('/', verifyToken, checkRole("admin"), validateRequest(createSchemaCoderClan), coderClanController.create);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
//
// PENDIENTE APARTE (BUGS.md #8): el parametro se llama ':id' pero el controlador
// lee `req.params.coder_id`, que llega undefined. Hay que unificar los dos:
// cambiar la ruta a '/:coder_id', o que el controlador lea req.params.id.
/**
 * @swagger
 * /api/coderclans/{coder_id}:
 *   patch:
 *     summary: Cerrar la asignacion activa de un coder (admin o team leader)
 *     description: El parametro es el id del coder, no el de la asignacion. Si no se envia end_date se cierra con la fecha de hoy.
 *     tags:
 *       - CoderClan
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: coder_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del usuario con rol coder
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CoderClanClose'
 *     responses:
 *       200:
 *         description: Asignacion finalizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Asignacion finalizada
 *                 coderClan:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                     end_date:
 *                       type: string
 *                       format: date
 *                       example: 2026-12-15
 *       400:
 *         description: Datos invalidos
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 *       404:
 *         description: El coder no tiene una asignacion en un clan
 */
router.patch('/:coder_id', verifyToken, checkRole("admin", "team leader"), validateRequest(closeSchemaCoderClan), coderClanController.close);

export default router;
