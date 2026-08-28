/**
 * =============================================================================
 * src/models/type.route.model.ts  —  MODELO: TypeRoutes (rutas de formacion)
 * =============================================================================
 * Catalogo con los dos tipos de ruta que puede seguir un clan:
 * 'basica' y 'avanzada'.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";

class TypeRoute extends Model{
    declare id: string;
    declare name: string;
};

TypeRoute.init(
    {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name:{
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isIn: [['basica', 'avanzada']]
            }
        }
    },{
        sequelize: db,
        timestamps: false,
        tableName: 'TypeRoutes'
    }
);

// Mismo criterio que en los demas catalogos: normalizar antes de validar/guardar.
TypeRoute.beforeCreate(t => {
    t.name = t.name.toLowerCase();
});

TypeRoute.beforeUpdate(t => {
    t.name = t.name.toLowerCase();
});

export default TypeRoute;
