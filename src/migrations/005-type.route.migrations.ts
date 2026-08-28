/**
 * =============================================================================
 * MIGRACION 005 — Tabla `TypeRoutes`
 * =============================================================================
 * Catalogo de rutas de formacion (basica / avanzada). Tabla padre de `Clans`.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('TypeRoutes', {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name:{
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isIn: [['basica', 'avanzada']]
            }
        }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('TypeRoutes')
};