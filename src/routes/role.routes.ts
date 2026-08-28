/**
 * =============================================================================
 * src/routes/role.routes.ts  —  RUTAS DE ROLES (catalogo, solo lectura)
 * =============================================================================
 *   GET /api/roles   devuelve los tres roles con su UUID
 *
 * Es un endpoint clave para el frontend: al crear un usuario hay que enviar
 * `role_id`, y ese UUID se genera aleatoriamente en el seeder, asi que la unica
 * forma de conocerlo es consultarlo aqui.
 * =============================================================================
 */

import express, { type Request, type Response } from 'express';
import Roles from '../models/role.model.js';
const router = express.Router();

/**
 * @swagger
 * /api/roles:
 *   get:
 *     summary: Consultar todos los roles
 *     description: Aporta el role_id obligatorio al crear un usuario.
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
 *                       - admin
 *                       - team leader
 *                       - coder
 *                     example: coder
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', async (req: Request, res: Response) => {
    try {
    const roles = await Roles.findAll();
    res.json(roles);
    } catch (e) {
        // Errata: el mensaje dice "tipos de rutas" (copiado de otro archivo).
        // Deberia decir "roles". Ver BUGS.md #16.
        res.status(500).json({message: 'Error obteniendo los tipos de rutas', e})
    }
});

// GET por id comentado: siendo solo tres registros, listarlos todos basta y el
// frontend filtra en memoria.
// router.get('/:id', async(req: Request, res: Response) => {
//     const id =Number(req.params.id);
//     const role = await Roles.findByPk(id);
//
//     if(!role){
//         return res.status(404).json({message: 'Role not found'})
//     };
//
//     res.json(role);
// });

export default router;
