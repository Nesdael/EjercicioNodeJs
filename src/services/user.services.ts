/**
 * =============================================================================
 * src/services/user.services.ts  —  SERVICIO DE USUARIOS
 * =============================================================================
 * Logica de negocio de usuarios. Lo mas interesante es `create`, que escribe en
 * TRES tablas (Identifications, AddressUsers y Users) dentro de una TRANSACCION.
 * =============================================================================
 */

import db from "../config/db.js";
import User from "../models/user.model.js";
import Identification from "../models/identification.model.js";
import AddressUser from "../models/address.model.js";
import type { createUserData } from "../dto/user.schema.js";
import TypeIdentification from "../models/type.identification.model.js";
import Cities from "../models/cities.model.js";
import Roles from "../models/role.model.js";

/**
 * Lista todos los usuarios con sus datos relacionados ya "aplanados".
 *
 * `include` = JOIN. Sequelize los anida, incluso en varios niveles:
 *   User -> Identification -> TypeIdentification
 *   User -> AddressUser    -> Cities
 * `attributes` limita las columnas traidas de cada tabla (menos datos por la red).
 */
export const findAll = () => User.findAll({
    include: [
        {model: Identification, 
            attributes: ['number'],
            include: [
                // JOIN anidado: del documento se trae solo el nombre del tipo.
                {model: TypeIdentification, attributes: ['name']}
            ]
        },
        {model: AddressUser,
            attributes: ['address'],
            include: [
                {model: Cities, attributes: ['name', 'code_name']}
            ]
        },
        {model: Roles, attributes: ['name']}
    ],
    // `exclude` quita columnas del propio User.
    // CRITICO: 'password' nunca debe salir de la API, ni siquiera hasheada.
    // Excluirla aqui es mas eficiente que filtrarla despues: ni siquiera se
    // trae desde la base de datos.
    // Las FK tambien se ocultan porque su informacion ya viene en los include.
    attributes: {exclude: ['password', 'role_id','identification_id', 'address_user_id', 'createdAt', 'updatedAt' ]}
});

/**
 * Igual que findAll pero para un solo usuario, buscado por PK.
 * findByPk devuelve `null` si no existe (el controlador lo traduce a un 404).
 * Nota: aqui no se incluye Roles, a diferencia de findAll (inconsistencia menor).
 */
export const findByPk = (id: string) => User.findByPk(id, {
    include: [
        {model: Identification, 
            attributes: ['number'],
            include: [
                {model: TypeIdentification, attributes: ['name']}
            ]
        },
        {model: AddressUser,
            attributes: ['address'],
            include: [
                {model: Cities, attributes: ['name', 'code_name']}
            ]
        }
    ],
    attributes: {exclude: ['password', 'role_id','identification_id', 'address_user_id', 'createdAt', 'updatedAt' ]}
});

/**
 * Crea un usuario completo: documento + direccion + usuario.
 *
 * ?POR QUE UNA TRANSACCION?
 * Son tres INSERT dependientes. Si el tercero falla (por ejemplo, email
 * duplicado), sin transaccion quedarian huerfanas una identificacion y una
 * direccion sin dueno. La transaccion aplica el principio "todo o nada":
 *   commit()   -> se confirman los tres inserts a la vez
 *   rollback() -> se deshacen todos
 * Por eso cada create() recibe `{ transaction: t }`: sin ese parametro la
 * insercion viajaria fuera de la transaccion y no se revertiria.
 */
export const create = async (data: createUserData) => {
    const t = await db.transaction()
    try {

        // Se desestructura el DTO validado. Notese que trae campos de tres
        // tablas distintas mezclados en un solo body.
        const {
            first_name,
            last_name,
            email,
            password,
            phone,
            birth_date,
            role_id,
            type_identification_id,
            identification_number,
            city_id,
            address
        } = data

        // 1) Documento de identidad.
        const identification = await Identification.create({
            type_identification_id,
            number: identification_number
        }, { transaction: t});

        // 2) Direccion.
        const addressCreate = await AddressUser.create({
            city_id,
            address
        }, {transaction: t});

        // 3) Usuario, enlazando los ids recien generados en los pasos anteriores.
        //    La contrasena se hashea sola en el hook beforeCreate del modelo.
        const user = await User.create({
            first_name,
            last_name,
            email,
            password,
            phone,
            birth_date,
            role_id,
            identification_id: identification.id,
            address_user_id: addressCreate.id
        }, {transaction: t});

        // Confirma las tres inserciones de golpe.
        await t.commit();

        // Se devuelve el usuario SIN la contrasena.
        //   - toJSON()      -> convierte la instancia de Sequelize (que trae
        //                      metodos y estado interno) en un objeto plano.
        //   - password: _   -> destructuring con renombre: aparta el hash en una
        //                      variable que nadie usa (el `_` es la convencion
        //                      para "no me interesa este valor").
        //   - ...safe       -> el rest operator recoge todo lo demas en un objeto
        //                      NUEVO, sin mutar el original.
        // Aqui hay que filtrarla en memoria porque create() no admite la opcion
        // `attributes` que si usan findAll y findByPk.
        const { password: _, ...safe } = user.toJSON();
        return safe;
    } catch (error){
        // Deshace todo lo hecho en la transaccion.
        // El `await` importa: rollback() es asincrono, y sin esperarlo se
        // lanzaria el error con la reversion aun en curso.
        await t.rollback();

        // Se relanza para que el controlador decida el codigo HTTP
        // (409 si es duplicado, 400 si es FK invalida, etc.).
        throw error;
    }
};

/**
 * Activa/desactiva un usuario (BORRADO LOGICO).
 * No se hace DELETE porque romperia las FK de Clans y CoderClans y se perderia
 * el historial. Simplemente se invierte el booleano is_active.
 */
export const changeStatus = async (id:string) => {
    const user = await User.findByPk(id);
    if(!user){
        return null   // el controlador lo convierte en 404
    }
    await user.update({is_active: !user.is_active})
    return user;
}
