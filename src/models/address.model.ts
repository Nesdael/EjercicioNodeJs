/**
 * =============================================================================
 * src/models/address.model.ts  —  MODELO: AddressUsers (direcciones)
 * =============================================================================
 * Direccion de residencia de un usuario: la ciudad (FK a Cities) y el texto
 * de la direccion. Igual que Identification, se separo de Users para mantener
 * la tabla principal normalizada. La relacion con User es 1 a 1.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import Cities from "./cities.model.js";

class AddressUser extends Model{
    declare id: string;
    declare city_id: string;
    declare address: string;
}

AddressUser.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        city_id:{
            type: DataTypes.UUID,
            allowNull: false
        },
        address: {
            type: DataTypes.STRING,  // texto libre: "calle 40 # 46-223"
            allowNull: false
        }
    },{
        sequelize: db,
        timestamps: false,
        tableName: 'AddressUsers'
    }
);

// Una ciudad tiene muchas direcciones; cada direccion pertenece a una ciudad.
Cities.hasMany(AddressUser, {foreignKey: 'city_id'});
AddressUser.belongsTo(Cities, {foreignKey: 'city_id'});

export default AddressUser;
