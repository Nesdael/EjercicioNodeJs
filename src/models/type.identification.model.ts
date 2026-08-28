/**
 * =============================================================================
 * src/models/type.identification.model.ts  —  MODELO: TypeIdentifications
 * =============================================================================
 * Catalogo de tipos de documento de identidad colombianos (CC, TI, CE, PA...).
 * Cada Identification apunta a uno de estos registros.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";


class TypeIdentification extends Model{
    declare id: string;
    declare name: string;       // nombre completo: "cedula de ciudadania"
    declare code_name: string;  // abreviatura: "cc"
};

TypeIdentification.init(
    {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey:true
        },
        name:{
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
            validate: {
                // Lista cerrada de documentos validos. Al ser un catalogo fijo,
                // se restringe para que nadie inserte tipos inventados.
                isIn: [[
                    'cedula de ciudadania',
                    'tarjeta de identidad',
                    'cedula de extranjeria',
                    'pasaporte',
                    'permiso especial de permanencia',
                    'permiso por proteccion temporal',
                    'registro civil',
                    'numero de identificacion tributaria'
                ]]
            }
        },
        code_name:{
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
            validate: {
                // Las abreviaturas deben corresponder 1 a 1 con la lista de arriba.
                isIn: [['cc', 'ti', 'ce', 'pa', 'pep', 'ppt', 'rc', 'nit']]
            }
        }
    },{
        sequelize: db,
        timestamps: false,
        tableName: 'TypeIdentifications'
    }
);

// HOOKS: funciones que Sequelize ejecuta automaticamente en cierto momento
// del ciclo de vida del registro.
// Aqui se normaliza a minusculas ANTES de guardar, para que la validacion
// `isIn` (que distingue mayusculas) siempre reciba el formato esperado
// y no existan duplicados del tipo "CC" vs "cc".
TypeIdentification.beforeCreate(t => {
    t.name = t.name.toLowerCase();
    t.code_name = t.code_name.toLowerCase();
});

TypeIdentification.beforeUpdate(t => {
    t.name = t.name.toLowerCase();
    t.code_name = t.code_name.toLowerCase();
});

export default TypeIdentification;
