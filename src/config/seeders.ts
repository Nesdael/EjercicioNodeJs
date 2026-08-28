/**
 * =============================================================================
 * src/config/seeders.ts  —  MOTOR DE SEEDERS (Umzug)
 * =============================================================================
 * Mismo mecanismo que el migrator, pero para DATOS en vez de ESQUEMA.
 * Un SEEDER inserta datos iniciales/maestros que la aplicacion necesita para
 * funcionar: roles, ciudades, tipos de identificacion, jornadas, sedes...
 *
 * Se mantiene separado del migrator y con su propia tabla de control para poder
 * recargar datos sin tocar la estructura de las tablas.
 * =============================================================================
 */

import { SequelizeStorage, Umzug } from "umzug"
import db from "./db.js"

export const seeder = new Umzug({
    migrations:{
        // Igual que en migraciones, el orden numerico importa:
        // primero ciudades (003) y despues sedes (006), que dependen de ellas.
        glob: 'src/seeders/*.ts'
    },
    context: db.getQueryInterface(),

    storage: new SequelizeStorage({
        sequelize: db,
        // Tabla de control propia de los seeders (distinta de `migrations`),
        // para que ambos historiales no se mezclen.
        modelName: 'SequelizeData',
        timestamps: true
    }),
    logger: console
});
