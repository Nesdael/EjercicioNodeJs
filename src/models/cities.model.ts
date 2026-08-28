/**
 * =============================================================================
 * src/models/cities.model.ts  —  MODELO: Cities
 * =============================================================================
 * Catalogo de ciudades. `code_name` guarda el codigo DANE del municipio
 * (ej: 05001 = Medellin), que es unico y sirve para buscar la ciudad sin
 * depender del nombre (que puede tener tildes o variantes de escritura).
 *
 * Es tabla "padre" de AddressUsers y Campuses.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";

class Cities extends Model{
    declare id: string;
    declare name: string;
    declare code_name:string;
};

Cities.init(
    {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name:{
            type: DataTypes.STRING,
            allowNull: false
            // Nota: el nombre NO es unico a proposito; en Colombia hay municipios
            // homonimos en departamentos distintos. Lo unico es el codigo DANE.
        },
        code_name:{
            type: DataTypes.STRING,
            unique: true,
            allowNull: false 
        }
    },{
        sequelize: db,
        timestamps: false,
        tableName: 'Cities'
    }
);

export default Cities;
