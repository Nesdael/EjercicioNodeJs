/**
 * =============================================================================
 * src/routes/type.route.routes.ts  —  TIPOS DE RUTA (catalogo, solo lectura)
 * =============================================================================
 *   GET /api/type-routes   devuelve las rutas 'basica' y 'avanzada'
 *
 * Aporta el `type_route_id` necesario para crear un clan.
 * =============================================================================
 */

import express, { type Request, type Response } from 'express';
import TypeRoute from '../models/type.route.model.js';


const router = express.Router();
/**
 * @swagger
 * /api/type-routes:
 *   get:
 *     summary: Consultar todos los tipos de ruta
 *     description: Aporta el type_route_id necesario para crear un clan.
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
 *                       - basica
 *                       - avanzada
 *                     example: basica
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', async (req: Request, res: Response) => {
    try{
    const tr = await TypeRoute.findAll()
    res.json(tr);
    } catch (error) {
        res.status(500).json({message: 'Error obteniendo los tipos de rutas', error})
    }
});

// GET por id comentado: solo hay dos registros.
// router.get('/:id', async(req: Request, res: Response) => {
//     const id = Number (req.params.id);
//     const tr = await TypeRoute.findByPk(id);
//     if(!tr){
//         return res.status(404).json({message: 'schedule not found'})
//     };
//     res.json(tr);
// });

export default router;
