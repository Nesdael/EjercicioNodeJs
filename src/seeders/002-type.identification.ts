/**
 * =============================================================================
 * SEEDER 002 — Tipos de identificacion
 * =============================================================================
 * Carga los 8 tipos de documento colombianos con su abreviatura.
 * Los valores coinciden exactamente con la validacion `isIn` del modelo: si se
 * escribiera uno distinto, el catalogo pasaria (bulkInsert no valida) pero
 * cualquier update posterior desde el ORM fallaria.
 * =============================================================================
 */

import { QueryInterface } from "sequelize";
import {randomUUID} from 'crypto';

export async function up({
    context
}: {
    context: QueryInterface
}){
    await context.bulkInsert('TypeIdentifications', [
        {
            id: randomUUID(),
            name: 'cedula de ciudadania',
            code_name: 'cc'
        },
        {
            id: randomUUID(),
            name: 'tarjeta de identidad',
            code_name: 'ti'
        },
        {
            id: randomUUID(),
            name: 'cedula de extranjeria',
            code_name: 'ce'
        },
        {
            id: randomUUID(),
            name: 'pasaporte',
            code_name: 'pa'
        },
        {
            id: randomUUID(),
            name: 'permiso especial de permanencia',
            code_name: 'pep'
        },
        {
            id: randomUUID(),
            name: 'permiso por proteccion temporal',
            code_name: 'ppt'
        },
        {
            id: randomUUID(),
            name: 'registro civil',
            code_name: 'rc'
        },
        {
            id: randomUUID(),
            name: 'numero de identificacion tributaria',
            code_name: 'nit'
        }
    ]);
};

export async function down({
    context
}: {
    context: QueryInterface
}) {

    await context.bulkDelete('TypeIdentifications', {})
}