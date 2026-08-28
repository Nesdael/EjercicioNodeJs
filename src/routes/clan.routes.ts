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

/**
 * @swagger
 * /api/clans:
 *   get:
 *     summary: Consultar todos los clanes
 *     tags:
 *       - Clan
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Listado de todos los clanes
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
 *                   name:
 *                     type: string
 *                     example: alpha
 *                   ruta:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         enum:
 *                           - basica
 *                           - avanzada
 *                         example: basica
 *                   tl:
 *                     type: object
 *                     properties:
 *                       first_name:
 *                         type: string
 *                         example: Ana
 *                       last_name:
 *                         type: string
 *                         example: Gomez
 *                   Room:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         example: "1"
 *                       Campus:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: riwi medellin
 *                   Schedule:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         enum:
 *                           - am
 *                           - pm
 *                         example: am
 *                       start_time:
 *                         type: string
 *                         example: "06:00:00"
 *                       end_time:
 *                         type: string
 *                         example: "12:59:59"
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', verifyToken, clanController.getAll);
/**
 * @swagger
 * /api/clans/{id}:
 *   get:
 *     summary: Consultar un clan por id
 *     tags:
 *       - Clan
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del clan
 *     responses:
 *       200:
 *         description: Clan encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                 name:
 *                   type: string
 *                   example: alpha
 *                 ruta:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: basica
 *                 tl:
 *                   type: object
 *                   properties:
 *                     first_name:
 *                       type: string
 *                       example: Ana
 *                     last_name:
 *                       type: string
 *                       example: Gomez
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       404:
 *         description: Clan no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', verifyToken, clanController.getById);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
// Mientras el parentesis siga vacio, este endpoint respondera 403 SIEMPRE:
// con `Roles = []`, ningun rol puede estar incluido en la lista.
/**
 * @swagger
 * /api/clans:
 *   post:
 *     summary: Crear un clan (solo admin)
 *     description: Valida que el usuario indicado como tl_id exista y tenga rol team leader.
 *     tags:
 *       - Clan
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Clan'
 *     responses:
 *       201:
 *         description: Clan creado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Clan creado
 *                 clan:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                     name:
 *                       type: string
 *                       example: alpha
 *       400:
 *         description: Datos invalidos, o el team leader no existe o no tiene ese rol
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: El usuario asignado no tiene el rol de team leader
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 *       409:
 *         description: El nombre ya existe, el team leader ya tiene clan, o el salon esta ocupado
 */
router.post('/', verifyToken, checkRole("admin"), validateRequest(createSchemaClan), clanController.create);

// TODO: definir el/los rol(es) permitidos dentro de checkRole()
/**
 * @swagger
 * /api/clans/{id}:
 *   patch:
 *     summary: Actualizar parcialmente un clan (admin o team leader)
 *     description: Todos los campos son opcionales, envia solo lo que cambia.
 *     tags:
 *       - Clan
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del clan
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Clan'
 *     responses:
 *       200:
 *         description: Clan actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Clan actualizado
 *       400:
 *         description: Datos invalidos o regla de negocio incumplida
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 *       404:
 *         description: Clan no encontrado
 *       409:
 *         description: Conflicto con un clan existente
 */
router.patch('/:id', verifyToken, checkRole("admin", "team leader"), validateRequest(createSchemaClan.partial()), clanController.update);

export default router;
