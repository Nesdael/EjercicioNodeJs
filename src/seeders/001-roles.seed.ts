/**
 * =============================================================================
 * SEEDER 001 — Roles
 * =============================================================================
 * Inserta los tres roles del sistema. Sin estos datos la API no sirve: no se
 * puede crear ningun usuario porque `role_id` es obligatorio.
 *
 * `randomUUID()` (modulo nativo `crypto`) genera los UUID desde Node, porque
 * bulkInsert es SQL crudo y NO dispara los defaultValue del modelo.
 *
 * down() usa bulkDelete con filtro vacio `{}` = borra todas las filas de la tabla.
 * =============================================================================
 */

import { QueryInterface } from "sequelize";
import {randomUUID} from 'crypto'

export async function up({
    context
}: {
    context: QueryInterface
}){
    await context.bulkInsert('Roles', [
        {
            id: randomUUID(),
            name: 'team leader'
        },
        {
            id: randomUUID(),
            name: 'coder'
        },
        {
            id: randomUUID(),
            name: 'admin'
        }
    ]);
};

export async function down({
    context
}: {
    context: QueryInterface
}) {

    await context.bulkDelete('Roles', {})
}