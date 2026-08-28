/**
 * =============================================================================
 * src/routes/room.routes.ts  —  RUTAS DE SALONES (solo lectura)
 * =============================================================================
 *   GET /api/rooms   lista todos los salones
 *
 * Se usa para obtener el `room_id` necesario al crear un clan.
 * Mejora posible: aceptar un filtro por sede (?campus_id=...) e incluir el
 * nombre del campus en la respuesta, porque hoy solo devuelve el UUID y el
 * frontend tiene que cruzarlo por su cuenta.
 * =============================================================================
 */

import express, { type Request, type Response } from 'express';
import Room from '../models/room.model.js';
const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
    try{
    const rooms = await Room.findAll();
    res.json(rooms);
    } catch (error) {
        // Errata: el mensaje deberia decir "salones" (ver BUGS.md #16).
        res.status(500).json({message: 'Error obteniendo los tipos de rutas', error})
    }
});

// GET por id comentado (mismo motivo y mismo problema de Number() que en los demas).
// router.get('/:id', async (req: Request, res: Response) => {
//     const id = Number(req.params.id);
//     const rooms = await Room.findByPk(id);
//     if(!rooms){
//         return res.status(404).json({message: 'Room not found'})
//     };
//     res.json(rooms);
// });

export default router;
