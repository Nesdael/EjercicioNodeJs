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
