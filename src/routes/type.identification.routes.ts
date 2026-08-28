/**
 * =============================================================================
 * src/routes/type.identification.routes.ts  —  TIPOS DE DOCUMENTO (solo lectura)
 * =============================================================================
 *   GET /api/type-identifications   lista los 8 tipos de documento
 *
 * Aporta el `type_identification_id` que exige el formulario de creacion de
 * usuario.
 * =============================================================================
 */

import express, { type Request, type Response } from 'express';
import TypeIdentification from '../models/type.identification.model.js';
const router = express.Router();

/**
 * @swagger
 * /api/type-identifications:
 *   get:
 *     summary: Consultar todos los tipos de documento
 *     description: Aporta el type_identification_id del formulario de usuario.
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
 *                     example: cedula de ciudadania
 *                   code_name:
 *                     type: string
 *                     example: cc
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', async (req: Request, res: Response) => {
    try{
    const ti = await TypeIdentification.findAll()
    res.json(ti);
    } catch (error) {
        res.status(500).json({message: 'Error obteniendo los tipos de identificaciones', error})
    }
});

// GET por id comentado: el catalogo es pequeno y se consume completo.
// router.get('/:id', async(req: Request, res: Response) => {
//     const id = Number(req.params.id);
//     const ti = await TypeIdentification.findByPk(id);
//     if(!ti){
//         return res.status(404).json({message: 'Type identification'})
//     };
//     res.json(ti)
// });
export default router;
