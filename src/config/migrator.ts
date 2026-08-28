/**
 * =============================================================================
 * src/config/migrator.ts  —  MOTOR DE MIGRACIONES (Umzug)
 * =============================================================================
 * Umzug es la libreria que ejecuta las migraciones. Una MIGRACION es un archivo
 * que describe un cambio de esquema (crear tabla, agregar columna...) con dos
 * funciones: `up()` para aplicarlo y `down()` para revertirlo.
 *
 * Ventaja frente a `db.sync()`: el historial de cambios queda versionado en Git
 * y registrado en la propia base de datos, y el equipo puede reproducir el mismo
 * esquema en cualquier maquina.
 * =============================================================================
 */

import { Umzug, SequelizeStorage } from 'umzug';
import db from './db.js';

export const migrator = new Umzug({
    migrations: {
        // Patron de archivos a ejecutar. Se ordenan alfabeticamente, por eso los
        // nombres van numerados (001-, 002-, ...): garantiza que las tablas padre
        // se creen antes que las tablas que las referencian con FOREIGN KEY.
        glob: 'src/migrations/*.ts'
    },

    // `context` es lo que recibe cada migracion como parametro.
    // QueryInterface expone metodos como createTable, addColumn, addIndex, etc.
    context: db.getQueryInterface(),

    storage: new SequelizeStorage({
        sequelize: db,
        // Tabla donde Umzug anota que migraciones ya se ejecutaron.
        // Gracias a esto, correr `npm run migrate` dos veces no duplica nada.
        tableName: 'migrations',
        timestamps: true
    }),

    // Muestra en consola que migracion se esta aplicando.
    logger: console
});
