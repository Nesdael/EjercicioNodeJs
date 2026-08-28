/**
 * =============================================================================
 * src/dto/coderClan.shema.ts  —  DTOs DE ASIGNACION CODER-CLAN (Zod)
 * =============================================================================
 * Dos esquemas para dos operaciones distintas:
 *   - createSchemaCoderClan -> abrir una asignacion (POST)
 *   - closeSchemaCoderClan  -> cerrarla (PATCH)
 *
 * (El nombre del archivo tiene una errata: dice "shema" en vez de "schema".
 *  Se conserva porque dos imports dependen de el; ver BUGS.md #16.)
 * =============================================================================
 */

import z from "zod";

export const createSchemaCoderClan = z.object({
    clan_id: z.uuid('El clan debe ser un UUID valido'),
    coder_id: z.uuid('El coder debe ser un UUID valido'),

    // Opcional: si no se envia, la columna usa su defaultValue (la fecha actual).
    start_date: z.iso.date('La fecha de inicio debe tener formato YYYY-MM-DD').optional()
});

export const closeSchemaCoderClan = z.object({
    // Tambien opcional: el servicio pone la fecha de hoy si no llega ninguna.
    end_date: z.iso.date('La fecha de finalizacion debe tener formato YYYY-MM-DD').optional()
});

export type createCoderClan = z.infer<typeof createSchemaCoderClan>;
export type closeCoderClan = z.infer<typeof closeSchemaCoderClan>;
