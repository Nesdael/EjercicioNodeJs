/**
 * =============================================================================
 * src/models/role.model.ts  —  MODELO: Roles
 * =============================================================================
 * Tabla maestra (catalogo) con los tres perfiles de la plataforma:
 *   - admin        -> gestiona usuarios
 *   - team leader  -> lider a cargo de un clan
 *   - coder        -> estudiante asignado a un clan
 *
 * Un MODELO en Sequelize es la representacion en codigo de una tabla: define
 * columnas, tipos, validaciones y relaciones, y ofrece metodos (findAll, create...).
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";


// La clase extiende Model para heredar todos los metodos del ORM.
class Roles extends Model{
    // `declare` le dice a TypeScript "esta propiedad existe y tiene este tipo",
    // pero NO genera codigo JS. Es la forma recomendada en Sequelize v6+:
    // si se declararan como campos normales, sobrescribirian los getters
    // internos del ORM y las lecturas devolverian undefined.
    declare id: string;
    declare name: string;
};

Roles.init(
    {
        id:{
            type: DataTypes.UUID,          // identificador universal, no secuencial
            defaultValue: DataTypes.UUIDV4, // se genera automaticamente (v4 aleatorio)
            primaryKey:true
        },
        name:{
            type: DataTypes.STRING,
            unique: true,      // no puede haber dos roles con el mismo nombre
            allowNull: false,  // NOT NULL
            validate: {
                // Validacion a nivel de APLICACION (no de base de datos):
                // Sequelize rechaza el insert si el valor no esta en la lista.
                isIn: [["admin", "team leader", "coder"]]
            }
        }
    },{
        sequelize: db,        // instancia de conexion a usar
        timestamps: false,    // sin createdAt / updatedAt
        tableName: 'Roles'    // nombre exacto de la tabla (evita pluralizacion automatica)
    }
);

export default Roles;
