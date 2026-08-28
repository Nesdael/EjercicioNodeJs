/**
 * =============================================================================
 * src/routes/campus.routes.ts  —  RUTAS DE SEDES
 * =============================================================================
 * A diferencia de users / clans, este modulo NO usa controlador ni servicio:
 * la logica esta escrita directamente en la ruta y habla con el modelo.
 *
 * Es un estilo valido para CRUDs muy simples, pero rompe la consistencia del
 * proyecto. Lo ideal seria extraer campus.controller.ts + campus.services.ts,
 * como en los demas modulos.
 *
 *   GET  /api/campuses       lista de sedes
 *   GET  /api/campuses/:id   detalle
 *   POST /api/campuses       crear sede (con validacion Zod)
 *
 * PENDIENTE (BUGS.md #10): el POST no exige token, asi que cualquiera puede
 * crear sedes. Deberia llevar verifyToken + checkRole('admin').
 * =============================================================================
 */

import express, { type Request, type Response } from 'express';
import Campus from '../models/campus.model.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createSchemaCampus } from '../dto/campus.schema.js';
const router = express.Router();

router.get('/', async (req: Request, res: Response) => {
    try{
    const campuses = await Campus.findAll();
    res.json(campuses);
    } catch (e) {
        res.status(500).json({message: 'Error obteniendo las sedes', e})
    }
});

router.get('/:id', async(req: Request, res: Response) => {
    try{
    // req.params siempre entrega texto, y las PK del proyecto son UUID, que es
    // texto: no hay que convertir nada. El `as string` es solo para TypeScript,
    // que por noUncheckedIndexedAccess cree que podria ser undefined.
    const id =req.params.id as string;
    const campuses = await Campus.findByPk(id)
    if(!campuses){
        return res.status(404).json({message: 'Campus not found'})
    };
    res.json(campuses)
    } catch (e){
        res.status(500).json({message: 'Error obteniendo las sede', e})
    } 
});

// Unico endpoint de escritura del modulo. El middleware valida el body antes
// de llegar aqui, por eso se puede desestructurar con confianza.
router.post('/', validateRequest(createSchemaCampus) ,async (req: Request, res: Response) => {
    try {
        const { name, city_id, address } = req.body;

        const campus = await Campus.create({ name, city_id, address });

        res.status(201).json({ message: 'Campus created', campus });
    } catch (error) {
        // Nota: aqui no se distinguen los errores de Sequelize como en
        // clan.controller. Un nombre de sede repetido devuelve 400 en vez de 409.
        res.status(400).json({ message: 'Error creating campus', error });
    }
});

export default router;
