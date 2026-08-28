/**
 * =============================================================================
 * src/config/migrate-up.ts  —  SCRIPT: APLICAR MIGRACIONES
 * =============================================================================
 * Se ejecuta con:  npm run migrate
 * Aplica TODAS las migraciones pendientes en orden (crea el esquema completo).
 *
 * Nota: se usa `await` en el nivel superior del archivo (top-level await),
 * posible gracias a que el proyecto es ESM ("type": "module").
 * =============================================================================
 */

import { migrator } from "./migrator.js";

try {
    // up() sin argumentos = ejecutar todas las migraciones que aun no estan
    // registradas en la tabla `migrations`.
    await migrator.up();

    console.log('Migraciones ejecutadas correctamente');
} catch (error) {
    console.error('Error ejecutando migraciones:', error);

    // Codigo de salida 1 = fallo. Importante para pipelines de CI/CD.
    process.exit(1);
}
