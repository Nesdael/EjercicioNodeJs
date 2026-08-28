/**
 * =============================================================================
 * src/controllers/clan.controller.ts  —  CONTROLADOR DE CLANES
 * =============================================================================
 * Buen ejemplo de MANEJO DE ERRORES POR TIPO: segun la clase del error lanzado
 * se responde un codigo distinto, lo que hace la API mucho mas util para el
 * cliente que un 500 generico.
 *
 *   BusinessError             -> 400  (regla de negocio incumplida)
 *   UniqueConstraintError     -> 409  (nombre, tl o salon+jornada ya ocupados)
 *   ForeignKeyConstraintError -> 400  (ruta/salon/jornada inexistente)
 * =============================================================================
 */

import type { Request, Response } from "express";
import * as clanService from '../services/clan.services.js'; 
import { ForeignKeyConstraintError, UniqueConstraintError } from "sequelize";

/** GET /api/clans — lista los clanes con ruta, lider, salon y jornada. */
export const getAll = async (req: Request, res: Response) => {
    try{
        const clans = await clanService.findAll();
        res.json(clans)
    } catch (error){
        res.status(500).json({message: 'Error obteniendo los usuarios', error})
    }
};

/** GET /api/clans/:id — obtiene un clan por id. */
export const getById = async (req: Request, res: Response) => {
    try{
        // `as string` es necesario porque tsconfig tiene noUncheckedIndexedAccess:
        // TypeScript considera que req.params.id podria ser undefined.
        const id = req.params.id as string
        const clans = await clanService.findByPk(id)
        if(!clans){
            return res.status(404).json({message: 'Clan not found'})
        }
        res.json(clans)
    } catch (error){
        // Errata: la clave dice 'messsage' con tres eses, asi que un cliente que
        // lea response.message recibira undefined (ver BUGS.md #16).
        res.status(500).json({messsage: 'Error obtenido el usuario', error})
    }
};

/** POST /api/clans — crea un clan. */
export const create = async (req: Request, res: Response) =>{
    try {
        const clan = await clanService.create(req.body);
        res.status(201).json({message: 'Clan creado', clan})
    } catch (error) {
        // 400: el team leader no existe o no tiene ese rol.
        if(error instanceof clanService.BusinessError){
            return res.status(400).json({message: error.message})
        }
        // 409: choca con una restriccion UNIQUE. Puede ser el nombre del clan,
        // el tl_id (ya lidera otro clan) o el indice room_id+schedule_id.
        // Como las tres causas comparten codigo, el mensaje las menciona todas.
        if(error instanceof UniqueConstraintError){
            return res.status(409).json({
                message: 'El nombre ya existe, el teal leader ya tiene clan, o el salon ya esta ocupado'
            });
        }
        // 400: se envio un UUID con formato valido pero que no existe en su tabla.
        if (error instanceof ForeignKeyConstraintError){
            return res.status(400).json({message: 'La ruta, el salon o la jornada no existen'})
        }

        res.status(400).json({message: 'Error creando clan', error})
    }
};

/** PATCH /api/clans/:id — actualiza parcialmente un clan. */
export const update = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const clan = await clanService.update(id, req.body);
        if (!clan){
            // El servicio devuelve null cuando el clan no existe.
            return res.status(404).json({message: 'Clan no encontrado'})
        }
        res.json({message: 'Clan actualizado', clan})
    } catch (error) {
        if(error instanceof clanService.BusinessError) {
            return res.status(400).json({message: error.message})
        }
        if(error instanceof UniqueConstraintError){
            return res.status(409).json({message: 'Conflicto con un clan existente'})
        }
        res.status(400).json({message: 'Error actualizando clan', error})        
    }
}
