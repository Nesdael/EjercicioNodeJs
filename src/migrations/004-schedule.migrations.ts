/**
 * =============================================================================
 * MIGRACION 004 — Tabla `Schedules`
 * =============================================================================
 * Jornadas am / pm con su rango horario. Tabla padre de `Clans` (011).
 * El tipo TIME de PostgreSQL guarda solo la hora, sin fecha.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Schedules', {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isIn: [['am', 'pm']]
            }
        },
        start_time:{
            type: DataTypes.TIME,
            allowNull: false
        },
        end_time:{
            type: DataTypes.TIME,
            allowNull: false
        }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Schedules')
};