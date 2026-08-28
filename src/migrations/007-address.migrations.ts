/**
 * =============================================================================
 * MIGRACION 007 — Tabla `AddressUsers`
 * =============================================================================
 * Direcciones de usuarios, con FK hacia `Cities`. Debe ir despues de la 003.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('AddressUsers', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        city_id:{
            type: DataTypes.UUID,
            allowNull: false,
            references:{
                model: 'Cities',
                key: 'id'
            }
        },
        address: {
            type: DataTypes.STRING,
            allowNull: false
        }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('AddressUsers')
};