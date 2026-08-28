/**
 * =============================================================================
 * MIGRACION 008 — Tabla `Campuses` (sedes)
 * =============================================================================
 * Sedes fisicas con FK hacia `Cities`. Tabla padre de `Rooms` (009).
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Campuses', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        city_id: {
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
    await context.dropTable('Campuses')
};