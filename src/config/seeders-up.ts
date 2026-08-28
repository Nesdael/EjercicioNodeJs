/**
 * =============================================================================
 * src/config/seeders-up.ts  —  SCRIPT: INSERTAR DATOS INICIALES
 * =============================================================================
 * Se ejecuta con:  npm run seed
 * IMPORTANTE: debe correrse DESPUES de `npm run migrate`, porque los seeders
 * insertan filas en tablas que las migraciones tienen que haber creado antes.
 * =============================================================================
 */

import { seeder } from "./seeders.js";

try {

    await seeder.up();

    console.log('Seeders executed successfully');
}catch (error){
    console.error('Error executing seeders', error);

    process.exit(1)
};
