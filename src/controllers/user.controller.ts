/**
 * =============================================================================
 * src/controllers/user.controller.ts  —  CONTROLADOR DE USUARIOS
 * =============================================================================
 * Traduce las peticiones HTTP de /api/users a llamadas al servicio de usuarios
 * y convierte los errores de Sequelize en codigos de estado adecuados.
 *
 * Codigos usados:
 *   200 OK          -> lectura o actualizacion correcta
 *   201 Created     -> recurso creado
 *   400 Bad Request -> datos invalidos
 *   404 Not Found   -> el recurso no existe
 *   409 Conflict    -> choca con un dato unico ya existente
 *   500 Internal    -> fallo inesperado
 * =============================================================================
 */

import type { Request, Response } from 'express';
import * as userService from '../services/user.services.js';

// Clases de error de Sequelize:
//   UniqueConstraintError     -> se violo un UNIQUE (email o documento repetido)
//   ForeignKeyConstraintError -> se apunto a una FK inexistente
import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';

/** GET /api/users — lista todos los usuarios (requiere token). */
export const getAll = async (req:Request, res: Response) => {
    try{
        const users = await userService.findAll();
        res.json(users)
    } catch (error){
        res.status(500).json({message: 'Error obteniendo los usuarios', error})
    }
};

/**
 * GET /api/users/:id — obtiene un usuario.
 * `Request<{id: string}>` tipa req.params para que TypeScript sepa que existe
 * un parametro `id` de tipo string.
 */
export const getById =  async (req: Request<{id: string}>, res: Response) => {

    try{
        const user = await userService.findByPk(req.params.id)
        if(!user) {
            // El servicio devuelve null cuando no existe -> 404.
            return res.status(404).json({message: ' User no found'});
        }
        res.json(user)
    } catch(error){
        res.status(500).json({message: "error obteniendo el usuario", error})
    }
};

/**
 * POST /api/users — crea un usuario (solo admin).
 * El body ya viene validado por validateRequest(createSchemaUser) en la ruta,
 * asi que aqui se puede pasar req.body directo al servicio.
 */
export const create = async (req: Request, res: Response) => {
    try{
        // El servicio devuelve el usuario ya sin la contrasena.
        const user = await userService.create(req.body);
        res.status(201).json({message: 'Usarios creado con exito', user})
    } catch(error){
        // MANEJO DE ERRORES POR TIPO: segun la clase del error se responde un
        // codigo distinto, lo que hace la API mucho mas util para el cliente
        // que un 500 generico.

        // 409: el email o el numero de documento ya existen (violacion de UNIQUE).
        if (error instanceof UniqueConstraintError){
            return res.status(409).json({message: 'El email o la identificacion ya existen'})
        };
        // Se envio un UUID bien formado pero que no existe en su tabla
        // (rol, ciudad o tipo de identificacion inexistente).
        if(error instanceof ForeignKeyConstraintError){
            return res.status(409).json({message: 'El rol, la ciudad o el tipo de identificacion deben ser obligatorios '})
        };
        // Cualquier otro fallo.
        res.status(400).json({message: 'Error creando el usuario', error})
    }
}

/**
 * PATCH /api/users/status/:id — activa/desactiva un usuario (admin o team leader).
 * Implementa el borrado logico: alterna is_active en lugar de borrar la fila.
 */
export const changeUser = async (req: Request<{id: string}>, res: Response) => {
    try {
        const user = await userService.changeStatus(req.params.id);
        if(!user){
            return res.status(404).json({message: 'User not found'})
        }
        res.json({message: 'Status updated', user})
    } catch (error){
        res.status(400).json({message: 'Error status updated', error})
    }
}
