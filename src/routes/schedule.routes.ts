/**
 * =============================================================================
 * src/routes/schedule.routes.ts  —  RUTAS DE JORNADAS (catalogo, solo lectura)
 * =============================================================================
 *   GET /api/schedules   devuelve las jornadas am y pm con sus horarios
 *
 * Necesario para obtener el `schedule_id` al crear un clan.
 * =============================================================================
 */

import express, { type Request, type Response } from 'express';
import Schedule from '../models/schedule.model.js';

const router = express.Router();

/**
 * @swagger
 * /api/schedules:
 *   get:
 *     summary: Consultar todas las jornadas
 *     description: Aporta el schedule_id necesario para crear un clan.
 *     tags:
 *       - Catalogo
 *     responses:
 *       200:
 *         description: Listado obtenido correctamente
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
 *                     enum:
 *                       - am
 *                       - pm
 *                     example: am
 *                   start_time:
 *                     type: string
 *                     example: "06:00:00"
 *                   end_time:
 *                     type: string
 *                     example: "12:59:59"
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', async (req: Request, res: Response) => {
   try{ 
    const schedules = await Schedule.findAll()
    res.json(schedules);
   } catch (error) {
        res.status(500).json({message: 'Error obteniendo los programas', error})
   }
});

// GET por id comentado: solo hay dos registros.
// router.get('/:id', async(req: Request, res: Response) => {
//     const id = Number (req.params.id);
//     const schedules = await Schedule.findByPk(id);
//     if(!schedules){
//         return res.status(404).json({message: 'schedule not found'})
//     };
//     res.json(schedules);
// });

export default router;
