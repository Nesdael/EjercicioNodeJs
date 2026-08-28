/**
 * =============================================================================
 * SEEDER 006 — Sedes (Campuses)
 * =============================================================================
 * Primer seeder DEPENDIENTE: necesita los UUID de las ciudades ya insertadas.
 *
 * Como los UUID se generan al azar en el seeder 003, no se pueden escribir a
 * mano. La solucion es consultarlos en tiempo de ejecucion:
 *   1. SELECT id, code_name FROM "Cities"  (con QueryTypes.SELECT para recibir
 *      un arreglo plano de objetos).
 *   2. `cityId(code)` busca la ciudad por su codigo DANE y devuelve su id.
 *   3. Si no la encuentra lanza un error: mejor fallar el seed que insertar
 *      una sede con una FK invalida.
 *
 * Las comillas dobles en 'SELECT ... FROM "Cities"' son obligatorias en
 * PostgreSQL para respetar las mayusculas del nombre de la tabla; sin ellas el
 * motor buscaria una tabla llamada `cities` en minusculas.
 * =============================================================================
 */

import { QueryInterface, QueryTypes } from 'sequelize';
import { randomUUID } from 'node:crypto';

export async function up({ 
    context 
}: { 
    context: QueryInterface 
}) {
    const cities = await context.sequelize.query<{ id: string; code_name: string }>(
        'SELECT id, code_name FROM "Cities"',
        { type: QueryTypes.SELECT }
    );

    const cityId = (code: string) => {
        const city = cities.find(c => c.code_name === code);
        if (!city) throw new Error(`No existe la ciudad ${code}`);
        return city.id;
    };

    await context.bulkInsert('Campuses', [
        {
            id: randomUUID(),
            name: 'riwi barranquilla',
            city_id: cityId('08001'),
            address: 'calle 40 # 46-223'
        },
        {
            id: randomUUID(),
            name: 'riwi medellin',
            city_id: cityId('05001'),
            address: 'calle 16 # 55-129, piso 3'
        }
    ]);
}

export async function down({ 
    context 
}: { context: QueryInterface }) {
    await context.bulkDelete('Campuses', {});
}