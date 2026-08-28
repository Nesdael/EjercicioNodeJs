/**
 * =============================================================================
 * src/config/seeders-down.ts  —  SCRIPT: REVERTIR DATOS INICIALES
 * =============================================================================
 * Se ejecuta con:  npm run seed:down
 * Ejecuta el `down()` del ultimo seeder aplicado (normalmente un bulkDelete).
 * =============================================================================
 */

import { seeder } from "./seeders.js";

try {
    await seeder.down();
    console.log('Seeders reverted successfully');
} catch (error) {
    console.error('Error reverting seeders', error);
    process.exit(1)
}
