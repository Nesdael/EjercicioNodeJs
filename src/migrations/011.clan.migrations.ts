/**
 * =============================================================================
 * MIGRACION 011 — Tabla `Clans`
 * =============================================================================
 * Depende de TypeRoutes, Users, Rooms y Schedules: por eso es de las ultimas.
 *
 * Restricciones que implementan reglas de negocio:
 *   - name UNIQUE                       -> no hay clanes homonimos
 *   - tl_id UNIQUE                      -> un team leader lidera un solo clan
 *   - indice unico (room_id, schedule_id) -> un salon no puede tener dos clanes
 *     en la misma jornada
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Clans', {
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
        type_route_id: {
            type: DataTypes.UUID,
            references: { model: 'TypeRoutes', key: 'id' },
            allowNull: false
        },
        tl_id: {
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' },
            allowNull: false,
            unique: true
        },
        room_id: {
            type: DataTypes.UUID,
            references: { model: 'Rooms', key: 'id' },
            allowNull: false
        },
        schedule_id: {
            type: DataTypes.UUID,
            references: { model: 'Schedules', key: 'id' },
            allowNull: false
        }
        })
        await context.addIndex('Clans', ['room_id', 'schedule_id'], {
        unique: true,
        name: 'uq_clan_room_schedule'
    });
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Clans')
};