/**
 * =============================================================================
 * src/models/coderClan.model.ts  —  MODELO: CoderClans
 * =============================================================================
 * Tabla intermedia (relacion N a M) entre Users(coders) y Clans, pero con datos
 * propios: fecha de inicio y fecha de fin de la asignacion.
 *
 * Por eso NO se usa `belongsToMany`: al tener atributos y un historial, conviene
 * modelarla como una entidad propia.
 *
 * Modelo de HISTORIAL:
 *   - end_date = null  -> asignacion ACTIVA (el coder esta hoy en ese clan)
 *   - end_date = fecha -> asignacion CERRADA (paso por ese clan en el pasado)
 * Asi un coder puede tener muchas filas historicas pero solo una activa.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import Clan from "./clan.model.js";
import User from "./user.model.js";

class CoderClan extends Model {
    declare id: string;
    declare clan_id: string;
    declare coder_id: string;
    declare start_date: string;
    declare end_date: string | null;  // null = asignacion vigente
};

CoderClan.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        clan_id: {
            type: DataTypes.UUID,
            allowNull: false
        },
        coder_id: {
            type: DataTypes.UUID,
            allowNull: false
        },
        start_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            defaultValue: DataTypes.NOW  // si no se envia, se usa la fecha de hoy
        },
        end_date: {
            type: DataTypes.DATEONLY,
            allowNull: true   // debe permitir null: es lo que marca "activo"
        }
    }, {
        sequelize: db,
        timestamps: false,
        tableName: 'CoderClans',
        indexes: [
            {
                // INDICE UNICO PARCIAL (funcionalidad de PostgreSQL):
                // la clausula `where` hace que la unicidad aplique SOLO a las
                // filas con end_date = null.
                // Resultado: un coder puede tener muchas asignaciones historicas
                // pero solo UNA activa al mismo tiempo. Regla garantizada por la
                // base de datos, no por el codigo.
                unique: true,
                name: 'uq_coder_activo',
                fields: ['coder_id'],
                where: { end_date: null }
            }
        ]
    }
);

// ASOCIACIONES.
// El alias 'coder' va en el belongsTo porque es la direccion que usan los
// servicios: los `include` parten de CoderClan hacia User. Si el alias
// estuviera solo en el hasMany, Sequelize lanzaria
// "User is not associated to CoderClan using an alias".
CoderClan.belongsTo(Clan, { foreignKey: 'clan_id' });
CoderClan.belongsTo(User, { foreignKey: 'coder_id', as: 'coder' });
Clan.hasMany(CoderClan, { foreignKey: 'clan_id' });
User.hasMany(CoderClan, { foreignKey: 'coder_id'});

export default CoderClan;
