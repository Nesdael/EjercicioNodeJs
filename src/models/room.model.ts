/**
 * =============================================================================
 * src/models/room.model.ts  —  MODELO: Rooms (salones)
 * =============================================================================
 * Salones de clase que pertenecen a una sede. Guardan su capacidad de personas.
 * Un salon puede alojar varios clanes, pero no dos en la misma jornada
 * (esa regla vive en el modelo Clan).
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import Campus from "./campus.model.js";

class Room extends Model{
    declare id: string;
    declare name: string;
    // Nota: en la BD la columna es INTEGER; el tipo declarado en TS es string.
    // Es una inconsistencia menor de tipado (ver BUGS.md #16).
    declare capacity: string;
    declare campus_id: string;
}

Room.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,  // "1", "2", "Sala Java"...
            allowNull: false
            // No es unique global: dos sedes pueden tener un salon "1".
            // La unicidad se define abajo, combinada con la sede.
        },
        capacity: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        campus_id: {
            type: DataTypes.UUID,
            allowNull: false
        }
    }, {
        sequelize: db,
        timestamps: false,
        tableName: 'Rooms',
        indexes:[
            {
                // INDICE UNICO COMPUESTO:
                // impide dos salones con el mismo nombre dentro de la MISMA sede,
                // pero permite repetir el nombre entre sedes distintas.
                // Ojo: la migracion 009 lo crea con el nombre 'uq_room_campuses_name';
                // conviene unificar los dos strings (ver BUGS.md #15).
                name: "uq_room_campus_name",
                unique: true,
                fields: ['campus_id', 'name']
            }
        ]
    }
);

Campus.hasMany(Room, { foreignKey: 'campus_id' });
Room.belongsTo(Campus, { foreignKey: 'campus_id' });

export default Room;
