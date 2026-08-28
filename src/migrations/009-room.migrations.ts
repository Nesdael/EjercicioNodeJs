/**
 * =============================================================================
 * MIGRACION 009 — Tabla `Rooms` (salones)
 * =============================================================================
 * Salones con FK hacia `Campuses`, y ademas un INDICE UNICO COMPUESTO sobre
 * (campus_id, name): dos sedes pueden tener un salon llamado "1", pero una
 * misma sede no puede repetirlo.
 *
 * `addIndex` va DESPUES de `createTable` dentro del mismo up(): el indice no se
 * puede crear sobre una tabla que aun no existe.
 *
 * Detalle: aqui el indice se llama 'uq_room_campuses_name' mientras que el
 * modelo lo declara como 'uq_room_campus_name'. No afecta el funcionamiento
 * porque quien crea el indice fisico es la migracion, pero conviene unificar
 * los dos strings (ver BUGS.md #15).
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Rooms', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        capacity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        campus_id: {
            type: DataTypes.UUID,
            references: { model: 'Campuses', key: 'id' },
            allowNull: false
        }
        })
        await context.addIndex('Rooms', ['campus_id', 'name'], {
            unique: true,
            name: 'uq_room_campus_name'
        })
};


export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Rooms')
};