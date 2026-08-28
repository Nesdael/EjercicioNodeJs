/**
 * =============================================================================
 * SEEDER 005 — Tipos de ruta
 * =============================================================================
 * Crea las rutas 'basica' y 'avanzada' que puede seguir un clan.
 * =============================================================================
 */

import type { QueryInterface } from "sequelize";
import {randomUUID} from 'crypto';

export async function up({
    context
}: {
    context: QueryInterface
}){
    await context.bulkInsert('TypeRoutes', [
        {
            id: randomUUID(),
            name: 'basica',
        },
        {
            id: randomUUID(),
            name: 'avanzada',
        }
    ])
};

export async function down({
    context
}: {
    context: QueryInterface
}) {
    await context.bulkDelete('TypeRoutes', {})
}