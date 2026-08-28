/**
 * =============================================================================
 * MIGRACION 012 — Tabla `CoderClans`
 * =============================================================================
 * Tabla puente coder <-> clan con historial (start_date / end_date).
 *
 * Lo mas interesante es el INDICE UNICO PARCIAL:
 *     addIndex('CoderClans', ['coder_id'], { unique: true, where: { end_date: null } })
 * En SQL equivale a:
 *     CREATE UNIQUE INDEX ... ON "CoderClans"(coder_id) WHERE end_date IS NULL;
 * La unicidad solo aplica a las filas activas, asi que un coder puede acumular
 * muchas asignaciones cerradas pero nunca dos abiertas al mismo tiempo.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('CoderClans', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        clan_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: { model: 'Clans', key: 'id' },
        },
        coder_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: { model: 'Users', key: 'id' },
        },
        start_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        end_date: {
            type: DataTypes.DATEONLY,
            allowNull: true
        }

        })
        await context.addIndex('CoderClans', ['coder_id'], {
        unique: true,
        name: 'uq_coder_activo',
        where: { end_date: null }
    });
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('CoderClans')
};