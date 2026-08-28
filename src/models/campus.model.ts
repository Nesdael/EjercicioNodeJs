/**
 * =============================================================================
 * src/models/campus.model.ts  —  MODELO: Campuses (sedes)
 * =============================================================================
 * Sedes fisicas de Riwi (ej: "riwi medellin"). Cada sede pertenece a una ciudad
 * y contiene varios salones (Rooms).
 *
 * Jerarquia completa:  City -> Campus -> Room -> Clan
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import Cities from "./cities.model.js";

class Campus extends Model{
    declare id: string;
    declare name: string;
    declare city_id: string;
    declare address: string;
}

Campus.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true   // el nombre de sede identifica de forma univoca
        },
        city_id: {
            type: DataTypes.UUID,
            allowNull: false
        },
        address: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        sequelize: db,
        timestamps: false,
        tableName: 'Campuses'
    }
)

Cities.hasMany(Campus, {foreignKey: 'city_id'});
Campus.belongsTo(Cities, {foreignKey: 'city_id'});

export default Campus;
