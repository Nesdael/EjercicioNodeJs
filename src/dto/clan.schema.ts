/**
 * =============================================================================
 * src/dto/clan.schema.ts  —  DTO DE CLAN (Zod)
 * =============================================================================
 * Valida el body de POST /api/clans y PATCH /api/clans/:id.
 *
 * En la ruta PATCH se reutiliza este mismo esquema con `.partial()`, que vuelve
 * todos los campos opcionales: asi una actualizacion parcial no obliga a
 * reenviar el objeto completo ni a escribir un segundo DTO.
 * =============================================================================
 */

import z from "zod";

export const createSchemaClan = z.object({
    name: z.string({ error: 'El nombre debe ser texto' })
        .min(1, 'El nombre del clan es obligatorio'),

    type_route_id: z.uuid('La ruta debe ser un UUID valido'),

    // Solo se valida que sea UUID. Que ese usuario tenga realmente el rol
    // 'team leader' se comprueba en clan.services.ts (regla de negocio).
    tl_id: z.uuid('El team leader debe ser un UUID valido'),

    room_id: z.uuid('El salon debe ser un UUID valido'),

    schedule_id: z.uuid('La jornada debe ser un UUID valido')
});

export type createClanData = z.infer<typeof createSchemaClan>;
