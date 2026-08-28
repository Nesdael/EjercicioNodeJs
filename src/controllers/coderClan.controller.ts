/**
 * =============================================================================
 * src/controllers/coderClan.controller.ts  —  CONTROLADOR DE ASIGNACIONES
 * =============================================================================
 * Endpoints para asignar coders a clanes y cerrar esas asignaciones.
 * Montado en /api/coderclans.
 * =============================================================================
 */

import type { Request, Response } from 'express';
import * as CoderClanService from '../services/coderClan.services.js';
import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';

/** GET /api/coderclans — lista todas las asignaciones (activas e historicas). */
export const getAll = async (req: Request, res: Response) => {
    try {
        const coderClans = await CoderClanService.findAll();
        res.json(coderClans)
    } catch (error){
        res.status(500).json({message: 'Error obteniendo asignaciones', error})
    }
};

/** GET /api/coderclans/:id — obtiene una asignacion por id. */
export const getById = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const coderClans = await CoderClanService.findByPk(id)
        if(!coderClans){
            return res.status(404).json({message: 'Asignacion no encontrada'})
        }
        res.json(coderClans)
    } catch (e) {
        res.status(500).json({message: 'Error obteniendo asignacion', e})
    }
};

/** POST /api/coderclans — asigna un coder a un clan (abre la asignacion). */
export const create = async (req: Request, res: Response) => {
    try{
        const coderClan = await CoderClanService.create(req.body);
        res.status(201).json({message: 'Coder asignado al clan', coderClan})
    } catch (error) {
        // El usuario no existe o no tiene rol 'coder'.
        if (error instanceof CoderClanService.BusinessError){
            return res.status(400).json({message: error.message})
        }
        // Salto el indice unico parcial: el coder ya tiene una asignacion activa.
        if (error instanceof UniqueConstraintError){
            return res.status(409).json({message: 'El coder ya esta asignado en otro clan'})
        }
        if (error instanceof ForeignKeyConstraintError){
            return res.status(400).json({message: 'El coder y el clan no existen'})
        }
        res.status(400).json({message: 'Error creando el usuario', error})
    }
};

/**
 * PATCH — cierra la asignacion activa de un coder.
 * Lee `coder_id` de la URL y una `end_date` opcional del body.
 *
 * PENDIENTE (BUGS.md #8): la ruta esta declarada como '/:id', asi que
 * req.params.coder_id llega undefined y este endpoint responde 404 siempre.
 * Hay que unificar los dos nombres: cambiar la ruta a '/:coder_id', o leer
 * aqui req.params.id.
 */
export const close = async (req: Request, res: Response) => {
    try{
        const coderClan = await CoderClanService.close(
            req.params.coder_id as string,
            req.body.end_date
        );
        if(!coderClan){
            return res.status(404).json({message: 'El coder no tiene una asignacion en un clan'})
        }

        res.json({message: 'Asignacion finalizada', coderClan})
    } catch (error){
        res.status(400).json({message: 'Error finalizado asignacion', error})
    }
};
