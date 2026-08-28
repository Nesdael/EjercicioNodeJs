/**
 * =============================================================================
 * src/routes/cities.routes.ts  —  RUTAS DE CIUDADES (catalogo, solo lectura)
 * =============================================================================
 * Las ciudades se cargan con el seeder 003 y no se crean por API: por eso solo
 * se exponen endpoints GET. Los de escritura quedaron comentados a proposito.
 *
 *   GET /api/cities       lista completa
 *   GET /api/cities/:id   detalle
 *
 * Uso tipico desde el frontend: llenar el desplegable de ciudades del
 * formulario de registro de usuario, del que sale el city_id que pide el DTO.
 * =============================================================================
 */

import express, { type Request, type Response } from 'express'
import Cities from '../models/cities.model.js';


const router = express.Router();

/**
 * @swagger
 * /api/cities:
 *   get:
 *     summary: Consultar todas las ciudades
 *     description: Aporta el city_id que piden los formularios de usuario y de sede.
 *     tags:
 *       - Catalogo
 *     responses:
 *       200:
 *         description: Listado de todas las ciudades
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
 *                     example: Medellin
 *                   code_name:
 *                     type: string
 *                     example: "05001"
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', async(req: Request, res: Response) => {
    try {
    const cities = await Cities.findAll();
    res.json(cities);
    } catch (e){
        res.status(500).json({message: 'Error obteniendo las ciudades', e})
    }
});

/**
 * @swagger
 * /api/cities/{id}:
 *   get:
 *     summary: Consultar una ciudad por id
 *     tags:
 *       - Catalogo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la ciudad
 *     responses:
 *       200:
 *         description: Ciudad encontrada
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
 *                   example: Medellin
 *                 code_name:
 *                   type: string
 *                   example: "05001"
 *       404:
 *         description: Ciudad no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', async(req: Request, res: Response) => {
    try {
    // El id llega como texto y como texto se usa: las PK son UUID.
    const id =req.params.id as string;
    const city = await Cities.findByPk(id);

    if(!city){
        return res.status(404).json({message: 'City not found'})
    };

    res.json(city);
    } catch (e) {
        res.status(500).json({message: 'Error obteniendo la ciudad deseada', e})
    }
});

// --- Endpoints de escritura deshabilitados a proposito ---
// Cities es un catalogo maestro (codigos DANE) que se carga por seeder.
// Permitir crear o editar ciudades desde la API abriria la puerta a datos
// inconsistentes en direcciones y sedes ya registradas.
// (Ademas estos bloques usan Number(req.params.id), que sobre un UUID da NaN.)
// router.post('/', async(req: Request, res: Response) => {
//     const { name, code_name} = req.body;
//     const cities = await Cities.create({
//         name,
//         code_name
//     });
//     res.json({message: 'Ciudad creada', cities});
// });

// router.put('/:id', async (req: Request, res: Response) => {
//     const id = Number (req.params.id);
//     const { name, code_name } = req.body;

//     const city = await Cities.findByPk(id);

//     if (!city) {
//         return res.status(404).json({ message: 'City not found' });
//     }

//     await city.update({ name, code_name });

//     res.json({ message: 'Ciudad actualizada', city });
// });

// Los hooks de normalizacion pertenecen al modelo, no a la ruta.
// Cities.beforeCreate(cities => {
//     cities.name = cities.name.toLowerCase();
//     cities.code_name = cities.code_name.toLowerCase();
// });


export default router;
