/**
 * =============================================================================
 * src/models/clan.model.ts  —  MODELO: Clans
 * =============================================================================
 * Un CLAN es un grupo de formacion. Reune todo lo demas:
 *   - una ruta   (basica / avanzada)   -> type_route_id
 *   - un lider   (usuario team leader) -> tl_id
 *   - un salon                          -> room_id
 *   - una jornada (am / pm)             -> schedule_id
 *
 * REGLAS DE NEGOCIO QUE GARANTIZA LA BASE DE DATOS:
 *   1. `name` unico             -> no hay dos clanes con el mismo nombre.
 *   2. `tl_id` unico            -> un team leader lidera como maximo un clan.
 *   3. indice (room_id, schedule_id) unico -> un salon no puede tener dos
 *      clanes en la misma jornada (evita choque de horarios).
 *
 * La regla "el usuario asignado como tl debe tener rol team leader" NO se puede
 * expresar en el esquema, por eso se valida en clan.services.ts.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import TypeRoute from "./type.route.model.js";
import User from "./user.model.js";
import Room from "./room.model.js";
import Schedule from "./schedule.model.js";

class Clan extends Model {
    declare id: string;
    declare name: string;
    declare type_route_id: string;
    declare tl_id: string;        // tl = team leader
    declare room_id: string;
    declare schedule_id: string;
};

Clan.init(
    {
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
            allowNull: false
        },
        tl_id: {
            type: DataTypes.UUID,
            allowNull: false,
            unique: true   // 1 team leader = 1 clan
        },
        room_id: {
            type: DataTypes.UUID,
            allowNull: false
        },
        schedule_id: {
            type: DataTypes.UUID,
            allowNull: false
        }
    }, {
        sequelize: db,
        timestamps: false,
        tableName: 'Clans',
        indexes: [
            {
                // Restriccion de disponibilidad del salon:
                // la combinacion salon + jornada solo puede existir una vez.
                unique: true,
                name: 'uq_clan_room_schedule',
                fields: ['room_id', 'schedule_id']
            }
        ]
    }
);

// Normaliza el nombre a minusculas para que la restriccion UNIQUE sea efectiva
// (en PostgreSQL 'Alpha' y 'alpha' son valores distintos y ambos pasarian).
Clan.beforeCreate(clan => {
    clan.name = clan.name.toLowerCase();
});

// El `if` es necesario aqui y no en beforeCreate: en un PATCH el body puede no
// traer `name`, y llamar toLowerCase() sobre undefined lanzaria TypeError.
Clan.beforeUpdate(clan => {
    if (clan.name) clan.name = clan.name.toLowerCase();
});

// ASOCIACIONES con ALIAS (`as`).
// El alias es necesario cuando el nombre de la relacion debe ser explicito o
// cuando hay riesgo de ambiguedad (Clan y CoderClan apuntan ambos a User).
// El mismo alias debe usarse luego en los `include` de los servicios.
Clan.belongsTo(TypeRoute, { foreignKey: 'type_route_id', as: 'ruta' });
Clan.belongsTo(User, { foreignKey: 'tl_id', as: 'tl' });
Clan.belongsTo(Room, { foreignKey: 'room_id' });
Clan.belongsTo(Schedule, { foreignKey: 'schedule_id' });

export default Clan;
