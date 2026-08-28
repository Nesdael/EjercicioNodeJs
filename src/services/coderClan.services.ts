/**
 * =============================================================================
 * src/services/coderClan.services.ts  —  SERVICIO DE ASIGNACIONES CODER-CLAN
 * =============================================================================
 * Gestiona el ciclo de vida de la pertenencia de un coder a un clan:
 *   create -> abre la asignacion (end_date = null)
 *   close  -> la cierra poniendo una fecha de fin
 *
 * La regla "un coder solo puede estar activo en un clan" la garantiza el indice
 * unico parcial de la tabla (ver coderClan.model.ts); aqui se valida lo que la
 * base de datos no puede: que el usuario tenga rol 'coder'.
 * =============================================================================
 */

import User from "../models/user.model.js"
import Roles from "../models/role.model.js";
import Clan from "../models/clan.model.js";
import CoderClan from "../models/coderClan.model.js";
import type { createCoderClan } from "../dto/coderClan.shema.js";

// Mismo patron que en clan.services: error propio para diferenciar
// "dato invalido del cliente" (400) de "error inesperado" (500).
export class BusinessError extends Error {};

/**
 * Devuelve la fecha de hoy como 'YYYY-MM-DD'.
 * toISOString() da '2026-08-28T15:30:00.000Z' y split('T')[0] se queda con la
 * parte de fecha, que es el formato que espera la columna DATEONLY.
 * (Detalle: toISOString usa UTC, asi que cerca de medianoche en Colombia
 *  (UTC-5) podria adelantar un dia.)
 */
const today = () => new Date().toISOString().split('T')[0]

/**
 * Valida que el usuario exista y tenga rol 'coder'.
 * Aqui se compara por NOMBRE del rol (se trae el rol del usuario), al reves que
 * en clan.services, que compara por id. Ambas formas funcionan.
 */
const validateCoder = async (coder_id: string) => {
    const user = await User.findByPk(coder_id);

    if(!user){
        throw new BusinessError('El usuario asignado no existe')
    }

    const role = await Roles.findByPk(user.role_id);

    if(role?.name !== 'coder'){
        throw new BusinessError ('El usuario asignado no tiene rol de coder')
    }
};

/**
 * Lista todas las asignaciones (activas e historicas) mostrando el nombre del
 * clan y del coder en vez de sus UUIDs.
 * El alias 'coder' coincide con el declarado en CoderClan.belongsTo(User).
 */
export const findAll = () => CoderClan.findAll({
    include: [
        {model: Clan, attributes: ['name']},
        {model: User, as: 'coder', attributes: ['first_name', 'last_name']}
    ],
    attributes: {exclude: ['clan_id', 'coder_id']}
})

export const findByPk = (id:string) => CoderClan.findByPk(id, {
    include: [
        {model: Clan, attributes: ['name']},
        {model: User, as: 'coder', attributes: ['first_name', 'last_name']}
    ],
    attributes: {exclude: ['clan_id', 'coder_id']} 
});

/**
 * Abre una asignacion. Si el coder ya tiene una activa, el indice unico parcial
 * de PostgreSQL lanza UniqueConstraintError y el controlador responde 409.
 */
export const create = async (data: createCoderClan) => {
    await validateCoder(data.coder_id);
    return CoderClan.create(data)
}

/**
 * Cierra la asignacion ACTIVA de un coder.
 * Busca la fila con end_date = null (solo puede haber una, por el indice unico
 * parcial) y le pone fecha de fin.
 * `end_date ?? today()` usa el operador de coalescencia nula: si no llega fecha
 * en el body, se cierra con la de hoy.
 * Devuelve null si el coder no tenia ninguna asignacion abierta -> 404.
 */
export const close = async (coder_id: string, end_date?: string) => {
    const current = await CoderClan.findOne({
        where: {coder_id, end_date: null}
    });

    if(!current) return null

    await current.update({end_date: end_date ?? today() })
    return current
}
