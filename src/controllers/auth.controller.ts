/**
 * =============================================================================
 * src/controllers/auth.controller.ts  —  CONTROLADOR DE AUTENTICACION
 * =============================================================================
 * Un CONTROLADOR es el puente entre HTTP y la logica de negocio:
 *   1. lee lo que llega en la peticion (body, params, query)
 *   2. llama al servicio correspondiente
 *   3. traduce el resultado (o el error) a un codigo de estado + JSON
 * No debe contener reglas de negocio ni consultas a la base de datos.
 * =============================================================================
 */

import type { Request, Response } from "express";
import { login } from "../services/auth.services.js";

export const loginController = async (req: Request, res: Response) => {
    const {email, password} = req.body;

    try {
        // El servicio devuelve { token } o lanza error si las credenciales fallan.
        const data = await login(email,password)
        res.json(data)   // 200 OK por defecto
    } catch (error) {
        // Cualquier fallo se responde como 401 con un mensaje generico, sin
        // detallar si fallo el email o la clave (buena practica de seguridad).
        res.status(401).json({message: 'Credenciales invalidas'})
    }
};
