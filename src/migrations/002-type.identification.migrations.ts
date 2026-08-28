/**
 * =============================================================================
 * MIGRACION 002 — Tabla `TypeIdentifications`
 * =============================================================================
 * Catalogo de tipos de documento. Debe crearse antes que `Identifications`
 * (migracion 006), que la referencia por FK.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('TypeIdentifications', {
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
                isIn: [['cc', 'ti', 'ce', 'pa', 'pep', 'ppt', 'rc', 'nit']]
            }
        }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('TypeIdentifications')
};