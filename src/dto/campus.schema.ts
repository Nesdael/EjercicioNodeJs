/**
 * =============================================================================
 * src/dto/campus.schema.ts  —  DTO DE SEDE (Zod)
 * =============================================================================
 * Valida el body de POST /api/campuses.
 * A diferencia de los otros DTOs, aqui no se exporta un tipo con z.infer porque
 * la ruta de campus no usa una capa de servicios: trabaja directo con el modelo.
 * =============================================================================
 */

import z from "zod";

export const createSchemaCampus = z.object({
    name: z.string({ error: 'El nombre debe ser texto' })
        .min(1, 'El nombre de la sede es obligatorio'),

    city_id: z.uuid('La ciudad debe ser un UUID valido'),

    address: z.string({ error: 'La direccion debe ser texto' })
        .min(1, 'La direccion es obligatoria')
});
