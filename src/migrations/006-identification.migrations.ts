/**
 * =============================================================================
 * MIGRACION 006 — Tabla `Identifications`
 * =============================================================================
 * Primera tabla con FOREIGN KEY real:
 *   references: { model: 'TypeIdentifications', key: 'id' }
 * genera la restriccion REFERENCES en PostgreSQL, de modo que el motor impide
 * insertar una identificacion con un tipo de documento inexistente y bloquea
 * el borrado de un tipo que este en uso.
 *
 * `number` es UNIQUE: un documento no puede registrarse dos veces.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Identifications', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        type_identification_id: {
            type: DataTypes.UUID,
            references: {model: 'TypeIdentifications', key: 'id'},
            allowNull: false
        },
        number: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Identifications')
};