/**
 * =============================================================================
 * src/config/db.ts  —  CONEXION A LA BASE DE DATOS (Sequelize)
 * =============================================================================
 * Crea UNA sola instancia de Sequelize que se comparte en todo el proyecto
 * (patron singleton). Todos los modelos, migraciones y seeders la importan
 * desde aqui, asi se reutiliza el mismo pool de conexiones.
 * =============================================================================
 */

import { Sequelize } from "sequelize";

// Carga el archivo .env y vuelca sus valores en `process.env`.
// Se hace en este archivo porque es de los primeros que se importan.
import 'dotenv/config';

// Credenciales de conexion leidas del entorno (nunca hardcodeadas en el codigo).
const {DATABASE_HOST,
    DATABASE_USER,
    DATABASE_PASSWORD,
    DATABASE_NAME,
} = process.env;

const db = new Sequelize(
    // Los `|| ''` evitan un error de tipos de TypeScript, porque process.env
    // puede ser `string | undefined`. Si la variable falta, la conexion fallara
    // al arrancar (que es el comportamiento deseado: fallar rapido).
    DATABASE_NAME || '',
    DATABASE_USER || '',
    DATABASE_PASSWORD || '',
    {
        host: DATABASE_HOST || '',

        // Motor de base de datos usado. Requiere los paquetes `pg` y `pg-hstore`.
        dialect: 'postgres',

        define: {
            // Opcion GLOBAL: por defecto ningun modelo tendra las columnas
            // createdAt / updatedAt. Los modelos que si las necesitan (como User)
            // activan `timestamps: true` de forma individual.
            timestamps: false
        }
    }
);

export default db;
