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
import { checkRole, verifyToken } from '../middlewares/verifyToken.js';
const router = express.Router();

/**
 * @swagger
 * /api/campuses:
 *   get:
 *     summary: Consultar todas las sedes
 *     tags:
 *       - Sede
 *     responses:
 *       200:
 *         description: Listado de todas las sedes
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
 *                     example: riwi medellin
 *                   city_id:
 *                     type: string
 *                     example: 665f1a2b-3c4d-4e6f-8890-1234567890cd
 *                   address:
 *                     type: string
 *                     example: calle 16 # 55-129, piso 3
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', async (req: Request, res: Response) => {
    try{
    const campuses = await Campus.findAll();
    res.json(campuses);
    } catch (e) {
        res.status(500).json({message: 'Error obteniendo las sedes', e})
    }
});

/**
 * @swagger
 * /api/campuses/{id}:
 *   get:
 *     summary: Consultar una sede por id
 *     tags:
 *       - Sede
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la sede
 *     responses:
 *       200:
 *         description: Sede encontrada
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
 *                   example: riwi medellin
 *                 address:
 *                   type: string
 *                   example: calle 16 # 55-129, piso 3
 *       404:
 *         description: Sede no encontrada
 *       500:
 *         description: Error interno del servidor
 */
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
/**
 * @swagger
 * /api/campuses:
 *   post:
 *     summary: Crear una sede (solo admin)
 *     tags:
 *       - Sede
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Campus'
 *     responses:
 *       201:
 *         description: Sede creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Campus created
 *                 campus:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 665f1a2b-3c4d-4e6f-8890-1234567890ab
 *                     name:
 *                       type: string
 *                       example: riwi bogota
 *       400:
 *         description: Datos invalidos
 *       401:
 *         description: Token no proporcionado, invalido o expirado
 *       403:
 *         description: No tienes permiso para acceder
 */
router.post('/', verifyToken, checkRole("admin"), validateRequest(createSchemaCampus) ,async (req: Request, res: Response) => {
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
