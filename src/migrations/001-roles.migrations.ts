/**
 * =============================================================================
 * MIGRACION 001 — Tabla `Roles`
 * =============================================================================
 * Primera migracion del proyecto: crea el catalogo de roles. Va de primera
 * porque `Users` (migracion 010) la referencia con una FOREIGN KEY, y en SQL la
 * tabla referenciada debe existir antes.
 *
 * ESTRUCTURA DE UNA MIGRACION (umzug):
 *   up({context})   -> aplica el cambio.  `context` es el QueryInterface de
 *                      Sequelize, la API para ejecutar DDL (createTable,
 *                      addColumn, addIndex, dropTable...).
 *   down({context}) -> deshace exactamente lo que hizo up(). Debe ser el espejo.
 *
 * Nota: las `validate` que se copian aqui desde el modelo NO generan nada en la
 * base de datos (Sequelize valida en memoria); son inofensivas pero redundantes
 * dentro de una migracion.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Roles', {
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
                isIn: [["admin", "team leader", "coder"]]
            }
        }        
    })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Roles')
};