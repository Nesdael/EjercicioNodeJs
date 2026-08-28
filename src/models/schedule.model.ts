/**
 * =============================================================================
 * src/models/schedule.model.ts  —  MODELO: Schedules (jornadas)
 * =============================================================================
 * Catalogo con las dos jornadas de formacion: 'am' y 'pm', cada una con su
 * hora de inicio y fin.
 *
 * Es clave para la regla de negocio "un salon no puede tener dos clanes en la
 * misma jornada" (indice unico room_id + schedule_id en el modelo Clan).
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";

class Schedule extends Model{
    declare id: string;
    declare name: string;
    declare start_time: string;
    declare end_time: string;
};

Schedule.init(
    {
        id:{
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,          // solo puede existir un 'am' y un 'pm'
            validate: {
                isIn: [['am', 'pm']]
            }
        },
        start_time:{
            type: DataTypes.TIME,  // tipo TIME de PostgreSQL: solo hora, sin fecha
            allowNull: false
        },
        end_time:{
            type: DataTypes.TIME,
            allowNull: false
        }
    },{
        sequelize: db,
        timestamps: false,
        tableName: 'Schedules'
      }
)

// Normalizacion a minusculas para que 'AM' y 'am' no se traten como distintos
// y para que pase la validacion isIn.
Schedule.beforeCreate(schedule => {
    schedule.name = schedule.name.toLowerCase();
});

Schedule.beforeUpdate(schedule => {
    schedule.name = schedule.name.toLowerCase();
});

export default Schedule;
