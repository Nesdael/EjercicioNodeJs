/**
 * =============================================================================
 * src/models/identification.model.ts  —  MODELO: Identifications
 * =============================================================================
 * Guarda el documento de identidad concreto de una persona: el tipo (FK a
 * TypeIdentifications) y el numero.
 *
 * ?Por que una tabla aparte y no dos columnas dentro de Users?
 * Es una decision de normalizacion: mantiene Users mas limpio y permite que el
 * numero de documento tenga su propia restriccion UNIQUE independiente.
 * La relacion con User es 1 a 1 (User.identification_id es unique).
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import TypeIdentification from "./type.identification.model.js";

class Identification extends Model{
    declare id: string;
    declare type_identification_id: string;
    declare number: string;
}

Identification.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        type_identification_id: {
            type: DataTypes.UUID,
            allowNull: false
            // La FOREIGN KEY real (REFERENCES) se declara en la migracion 006.
            // Aqui solo se describe la columna para el ORM.
        },
        number: {
            type: DataTypes.STRING,  // string y no numero: puede tener ceros a la
                                     // izquierda, letras (pasaportes) o guiones.
            allowNull: false,
            unique: true             // no puede repetirse un documento en el sistema
        }
    }, {
        sequelize: db,
        timestamps: false,
        tableName: 'Identifications'
    }
);

// ASOCIACIONES (relaciones entre modelos).
// hasMany + belongsTo describen la MISMA relacion desde los dos lados;
// declarar ambos permite hacer `include` en cualquier direccion.
TypeIdentification.hasMany(Identification, {foreignKey: 'type_identification_id'});
Identification.belongsTo(TypeIdentification, {foreignKey: 'type_identification_id'})

export default Identification;
