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
