/**
 * =============================================================================
 * SEEDER 007 — Salones (Rooms)
 * =============================================================================
 * Mismo patron que el seeder de sedes, un nivel mas abajo: consulta los
 * `Campuses` ya creados y resuelve su id por nombre para insertar 4 salones
 * en cada sede con su capacidad.
 * =============================================================================
 */

import { QueryInterface, QueryTypes } from 'sequelize';
import { randomUUID } from 'node:crypto';

export async function up({ 
    context 
}: { 
    context: QueryInterface 
}) {
    const campuses = await context.sequelize.query<{ id: string; name: string }>(
        'SELECT id, name FROM "Campuses"',
        { type: QueryTypes.SELECT }
    );

    const campusId = (name: string) => {
        const campus = campuses.find(c => c.name === name);
        if (!campus) throw new Error(`No existe el campus ${name}`);
        return campus.id;
    };

    await context.bulkInsert('Rooms', [
        {
            id: randomUUID(),
            name: '1',
            capacity: 30,
            campus_id: campusId('riwi barranquilla')
        },
        {
            id: randomUUID(),
            name: '2',
            capacity: 25,
            campus_id: campusId('riwi barranquilla')
        },
        {
            id: randomUUID(),
            name: '3',
            capacity: 35,
            campus_id: campusId('riwi barranquilla')
        },
        {
            id: randomUUID(),
            name: '4',
            capacity: 20,
            campus_id: campusId('riwi barranquilla')
        },
        {
            id: randomUUID(),
            name: '1',
            capacity: 40,
            campus_id: campusId('riwi medellin')
        },
        {
            id: randomUUID(),
            name: '2',
            capacity: 30,
            campus_id: campusId('riwi medellin')
        },
        {
            id: randomUUID(),
            name: '3',
            capacity: 28,
            campus_id: campusId('riwi medellin')
        },
        {
            id: randomUUID(),
            name: '4',
            capacity: 45,
            campus_id: campusId('riwi medellin')
        }
    ]);
}

export async function down({ 
    context 
}: { context: QueryInterface }) {
    await context.bulkDelete('Rooms', {});
}