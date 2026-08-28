/**
 * =============================================================================
 * src/services/auth.services.ts  —  SERVICIO DE AUTENTICACION
 * =============================================================================
 * Contiene la logica del login. La CAPA DE SERVICIOS es donde vive la regla de
 * negocio: no conoce `req` ni `res`, solo recibe datos y devuelve datos o lanza
 * errores. Eso la hace testeable y reutilizable.
 *
 * Flujo del login:
 *   1. Buscar el usuario por email.
 *   2. Comparar la contrasena enviada contra el hash guardado (bcrypt).
 *   3. Consultar el nombre del rol.
 *   4. Firmar un JWT con { id, role } y devolverlo.
 * =============================================================================
 */

import User from "../models/user.model.js";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken"
import Roles from "../models/role.model.js";

export const login = async (email: string, password: string) => {
    const user = await User.findOne({where: { email } });

   // Se lanza el MISMO mensaje si el email no existe o si la clave es incorrecta.
   // Es intencional: no revelar cual de los dos fallo evita que un atacante
   // descubra que correos estan registrados (enumeracion de usuarios).
   if (!user) {
    throw new Error ("Credenciales invalidas")
   }

   // bcrypt.compare vuelve a hashear la clave enviada con el mismo salt que
   // esta embebido en el hash almacenado y compara los resultados.
   // Nunca se descifra el hash: bcrypt es de una sola via.
   const ok = await bcrypt.compare(password, user.password);
   if (!ok){
    throw new Error("Credenciales invalidas");
   }

   // Se obtiene el NOMBRE del rol para meterlo en el token; asi checkRole puede
   // comparar contra "admin" / "team leader" sin ir a la base de datos en cada
   // peticion.
   const role= await Roles.findByPk(user.role_id)

   const secretKey = process.env.JWT_SECRET

   // Un JWT tiene 3 partes: header.payload.firma
   //   payload -> los datos que viajan (NO es secreto, va en base64: nunca meter
   //              contrasenas ni datos sensibles).
   //   firma   -> se calcula con secretKey; garantiza que nadie altero el payload.
   const token = jwt.sign(
    {id: user.id, role: role?.name},   // payload
    secretKey!,                        // clave secreta (del .env)
    {expiresIn: "2h"}                  // caducidad: limita el dano si se filtra
   );

   // Solo se devuelve el token; los datos del usuario nunca (incluyen el hash).
   return {token}
}
