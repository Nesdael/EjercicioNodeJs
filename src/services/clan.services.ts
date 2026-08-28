/**
 * =============================================================================
 * src/services/clan.services.ts  —  SERVICIO DE CLANES
 * =============================================================================
 * Aqui viven las reglas de negocio de los clanes, en particular la que la base
 * de datos no puede expresar: "el usuario asignado como tl debe tener el rol
 * team leader".
 *
 * Reparto de responsabilidades en este proyecto:
 *   Zod (DTO)     -> la forma de los datos    (?es un UUID?)
 *   PostgreSQL    -> la integridad             (?ese UUID existe? ?se repite?)
 *   Servicio      -> la regla de negocio       (?ese usuario es team leader?)
 * =============================================================================
 */

import type { createClanData } from "../dto/clan.schema.js";
import Campus from "../models/campus.model.js";
import Clan from "../models/clan.model.js";
import Roles from "../models/role.model.js";
import Room from "../models/room.model.js";
import Schedule from "../models/schedule.model.js";
import TypeRoute from "../models/type.route.model.js";
import User from "../models/user.model.js";

/**
 * Error de negocio propio.
 * Extender Error permite distinguirlo con `instanceof` en el controlador y
 * responder 400 (dato incorrecto del cliente) en lugar de 500 (fallo interno).
 * Es un patron muy util para separar "el usuario se equivoco" de "algo se rompio".
 */
export class BusinessError extends Error {}

/**
 * Valida que el usuario indicado como team leader exista y tenga ese rol.
 * Es privada (no se exporta): solo la usan create y update de este archivo.
 */
const validateTeamLeader = async (tl_id: string) => {
    const user = await User.findByPk(tl_id)

    if (!user) {
        throw new BusinessError('El usuario asignado como team leader no existe');
    }

    // Enfoque usado: se busca el id del rol 'team leader' y se compara con el
    // role_id del usuario. Una sola consulta al catalogo de roles.
    // const role = await Roles.findByPk(user.role_id)
   const tlRole = await Roles.findOne({where: {name: 'team leader'}});

    if(user.role_id !== tlRole?.id){
// Alternativa equivalente (comentada): traer el rol del usuario y comparar
// por nombre ->  if (role?.name !== 'team leader') { ... }
        throw new BusinessError('El usuario asignado no tiene el rol de team leader');
    }
};

/**
 * Lista los clanes con toda su informacion legible en vez de UUIDs sueltos:
 * nombre de la ruta, nombre del team leader, salon con su sede y jornada.
 * Los alias ('ruta', 'tl') deben coincidir con los declarados en clan.model.ts.
 */
export const findAll = () => Clan.findAll({
    include: [
      {model : TypeRoute,
        as: 'ruta',
        attributes: ['name']
      },
      {model: User,
        as: 'tl',
        attributes: ['first_name', 'last_name']   // nunca el email ni el hash
      },
      {
        model: Room,
        attributes: ['name'],
        // include anidado: del salon se saca tambien su sede.
        include: [{model: Campus, attributes: ['name']}]
      },
      {
        model: Schedule,
        attributes: ['name', 'start_time', 'end_time']
      }
    ],
    // Se ocultan las FK crudas: su contenido ya viene resuelto en los include.
    attributes: {exclude: ['tl_id', 'room_id', 'schedule_id', 'type_route_id']}
});

/**
 * Misma consulta que findAll pero para un solo clan.
 * (El bloque de includes esta duplicado; se podria extraer a una constante
 *  compartida para no repetirlo. Ver BUGS.md #16.)
 */
export const findByPk = (id: string) => Clan.findByPk(id,
  {
    include: [
      {model : TypeRoute,
        as: 'ruta',
        attributes: ['name']
      },
      {model: User,
        as: 'tl',
        attributes: ['first_name', 'last_name']
      },
      {
        model: Room,
        attributes: ['name'],
        include: [{model: Campus, attributes: ['name']}]
      },
      {
        model: Schedule,
        attributes: ['name', 'start_time', 'end_time']
      }
    ],
    attributes: {exclude: ['tl_id', 'room_id', 'schedule_id', 'type_route_id']}
}
)

/**
 * Crea un clan. Primero valida la regla de negocio del team leader; el resto de
 * restricciones (nombre repetido, salon ocupado, FK inexistente) las hace
 * cumplir PostgreSQL y el controlador traduce esos errores a 409 / 400.
 */
export const create = async (data: createClanData) => {
    await validateTeamLeader(data.tl_id);
    return Clan.create(data)
};

/**
 * Actualiza un clan.
 * `Partial<createClanData>` = todos los campos opcionales (es un PATCH).
 * Devuelve null si no existe, para que el controlador responda 404.
 * Solo revalida el team leader si el body trae un tl_id nuevo: si el PATCH solo
 * cambia el nombre, no tiene sentido volver a consultar el rol.
 */
export const update = async (id: string, data: Partial<createClanData>) => {
    const clan = await Clan.findByPk(id)

  if(!clan) {
    return null
  } 

  if (data.tl_id){
    await validateTeamLeader(data.tl_id)
  };

  await clan.update(data);
  return clan;
}

// --- Borrado fisico deshabilitado a proposito ---
// Eliminar un clan romperia las FK de CoderClans y borraria el historial de los
// coders que pasaron por el. Si algun dia se necesita, lo recomendable es un
// borrado logico (columna is_active) como el que ya usa User.
// export const remove = async (id: string)=>{
//     const clan = await Clan.findByPk(id)
//     if(!clan){
//         return null
//     }
//
//     await clan.destroy()
//     return clan
// }
