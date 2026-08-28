/**
 * =============================================================================
 * src/middlewares/validateRequest.ts  —  MIDDLEWARE DE VALIDACION
 * =============================================================================
 * Middleware GENERICO y REUTILIZABLE: recibe cualquier esquema de Zod y
 * devuelve un middleware de Express que valida `req.body` contra el.
 *
 * Es una "fabrica de middlewares" (una funcion que devuelve una funcion). Por
 * eso en las rutas se INVOCA con el esquema:
 *     router.post('/', validateRequest(createSchemaUser), controller.create)
 *
 * Ventaja: la validacion queda fuera de los controladores; el controlador puede
 * asumir que si su codigo se ejecuta, los datos ya son validos.
 * =============================================================================
 */

import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';

export const validateRequest = (schema: ZodType) =>
    (req: Request, res: Response, next: NextFunction) => {

        // safeParse NO lanza excepciones: devuelve { success, data | error }.
        // Es preferible a .parse() dentro de un try/catch en Express.
        const result = schema.safeParse(req.body);

        if (!result.success) {
            // 400 Bad Request: el cliente envio datos mal formados.
            return res.status(400).json({
                message: 'Datos invalidos',
                // Se transforman los issues de Zod a un formato amable:
                // `campo` = ruta de la propiedad ('address', 'user.email'...)
                // `mensaje` = texto definido en el esquema.
                // Devuelve TODOS los errores de una vez, no solo el primero.
                errors: result.error.issues.map(issue => ({
                    campo: issue.path.join('.'),
                    mensaje: issue.message
                }))
            });
        }

        // Se reemplaza el body por la version parseada de Zod: queda "limpio"
        // (sin campos extra que el cliente haya mandado de mas) y con los tipos
        // ya convertidos.
        req.body = result.data;

        // next() cede el control al siguiente middleware o al controlador.
        next();
    };
