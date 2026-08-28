/**
 * =============================================================================
 * MIGRACION 003 — Tabla `Cities`
 * =============================================================================
 * Catalogo de ciudades (codigo DANE en `code_name`). Tabla padre de
 * `AddressUsers` (007) y `Campuses` (008).
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Cities', {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name:{
            type: DataTypes.STRING,
            allowNull: false
        },
        code_name:{
            type: DataTypes.STRING,
            unique: true,
            allowNull: false 
        }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Cities')
};