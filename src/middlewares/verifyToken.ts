/**
 * =============================================================================
 * src/middlewares/verifyToken.ts  —  MIDDLEWARES DE SEGURIDAD (JWT)
 * =============================================================================
 * Dos middlewares que suelen encadenarse:
 *
 *   verifyToken  -> AUTENTICACION: "?quien eres?" Comprueba que el JWT sea
 *                   valido y guarda su payload en req.user.
 *   checkRole    -> AUTORIZACION:  "?puedes hacer esto?" Comprueba que el rol
 *                   del payload este entre los permitidos.
 *
 * Uso tipico en una ruta:
 *   router.post('/', verifyToken, checkRole("admin"), validateRequest(...), ctrl)
 *                    ^ autentica   ^ autoriza          ^ valida datos
 * =============================================================================
 */

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
    // El estandar es enviar el token en la cabecera:
    //   Authorization: Bearer <token>
    const header = req.headers.authorization;

    if(!header || !header?.startsWith("Bearer ")){
        // 401 Unauthorized: no hay credenciales o no tienen el formato esperado.
        return res.status(401).json({message: 'Token no proporcionado'})
    }

    // Se parte "Bearer xxx" por el espacio y se toma la segunda parte.
    const token = header.split(" ")[1]

    // Cubre el caso "Bearer " sin nada detras.
    if(!token){
        return res.status(401).json({message: 'token no proporcionado'})
    }

    try{
        // La misma clave secreta con la que se firmo el token en el login.
        const secretKey = process.env.JWT_SECRET

        // jwt.verify comprueba dos cosas y lanza excepcion si algo falla:
        //   1. que la firma sea autentica (el token no fue manipulado)
        //   2. que no haya expirado (claim `exp`)
        const payload = jwt.verify(token,secretKey!);

        // Se adjunta el payload a la peticion para que los siguientes
        // middlewares y controladores sepan quien es el usuario.
        // El `as any` es un atajo: lo limpio seria extender la interfaz Request
        // de Express con una propiedad `user` tipada (ver BUGS.md #1).
        (req as any).user = payload;

        next()

    } catch {
        // Firma invalida, token corrupto o expirado.
        return res.status(401).json({message: 'Token invalido o expirado'})
    }
} 

/**
 * Fabrica de middlewares de autorizacion por rol.
 * Se llama con los roles permitidos:  checkRole("admin", "team leader")
 * Usa parametros rest (...) para aceptar uno o varios.
 *
 * IMPORTANTE: debe ir SIEMPRE despues de verifyToken, porque depende de
 * req.user, que es lo que verifyToken deja preparado.
 *
 * OJO: si se invoca sin argumentos -> checkRole() -> `Roles` es un arreglo
 * vacio, ningun rol puede estar incluido y el middleware responde 403 a todos.
 * No es un error, es el comportamiento correcto de una lista de permitidos
 * vacia, pero deja el endpoint bloqueado hasta que se completen los roles.
 */
export const checkRole= (...Roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        // El payload del JWT incluye { id, role } (ver auth.services.ts).
        const user = (req as any).user;

        // Dos guardas encadenadas. El orden importa: `!user` va primero porque,
        // gracias al corto circuito de `||`, evita que la segunda intente leer
        // `user.role` sobre undefined y lance TypeError.
        if(!user || !Roles.includes( user.role)) {
            // 403 Forbidden: la identidad es valida, pero no tiene permiso.
            // (Distinto de 401, que significa "no se sabe quien eres".)
            return res.status(403).json({message: 'No tienes permiso para acceder'})
        }
        next()
    }
}
