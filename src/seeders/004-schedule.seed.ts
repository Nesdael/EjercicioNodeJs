/**
 * =============================================================================
 * SEEDER 004 — Jornadas
 * =============================================================================
 * Crea las dos jornadas: am (06:00–12:59:59) y pm (13:00–21:00).
 * =============================================================================
 */

import type { QueryInterface } from "sequelize";
import {randomUUID} from 'crypto';

export async function up({
    context
}: {
    context: QueryInterface
}){
    await context.bulkInsert('Schedules', [
        {
            id: randomUUID(),
            name: 'am',
            start_time: '06:00:00',
            end_time: '12:59:59'
        },
        {
            id: randomUUID(),
            name: 'pm',
            start_time: '13:00:00',
            end_time: '21:00:00'
        }
    ])
};

export async function down({
    context
}: {
    context: QueryInterface
}) {
    await context.bulkDelete('Schedules', {})
}