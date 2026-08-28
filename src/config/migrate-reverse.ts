/**
 * =============================================================================
 * src/config/migrate-reverse.ts  —  SCRIPT: REVERTIR MIGRACION
 * =============================================================================
 * Se ejecuta con:  npm run migrate:reverse
 * Ejecuta el `down()` de la ULTIMA migracion aplicada (una sola, no todas).
 * Util cuando una migracion recien creada quedo mal y hay que rehacerla.
 * =============================================================================
 */

import { migrator } from '../config/migrator.js';

try {
    // down() sin argumentos revierte solamente el ultimo paso.
    // Para revertir todo seria: migrator.down({ to: 0 })
    await migrator.down();

    console.log('Migration reverted successfully');
} catch (error) {
    console.error('Error reverting migration:', error);
    process.exit(1);
}
