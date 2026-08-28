/**
 * =============================================================================
 * src/dto/user.schema.ts  —  DTO / ESQUEMA DE VALIDACION DE USUARIO (Zod)
 * =============================================================================
 * Un DTO (Data Transfer Object) describe la FORMA que debe tener el JSON que
 * llega en el body de la peticion. Zod permite declarar esa forma y validarla
 * en tiempo de ejecucion.
 *
 * ?Por que hace falta si el modelo ya valida?
 *   - El modelo protege la BD; el DTO protege la API. Aqui se rechaza la
 *     peticion ANTES de tocar la base de datos, con mensajes claros para el
 *     cliente y en un solo lugar.
 *   - El DTO puede pedir campos que no existen como columnas de Users
 *     (identification_number, city_id, address): esos alimentan las tablas
 *     Identifications y AddressUsers dentro de la misma transaccion.
 *
 * Este esquema se aplica en la ruta mediante el middleware validateRequest().
 * =============================================================================
 */

import z from "zod";

export const createSchemaUser = z.object({
    first_name: z.string({ error: 'El nombre debe ser texto' })
        .min(1, 'El nombre es obligatorio'),

    last_name: z.string({ error: 'El apellido debe ser texto' })
        .min(1, 'El apellido es obligatorio'),

    // z.email() valida el formato del correo.
    email: z.email('El correo no tiene un formato valido'),

    // POLITICA DE CONTRASENA: cada .regex() exige un tipo de caracter.
    // Es una validacion de entrada; el hasheo ocurre despues, en el hook
    // beforeCreate del modelo User.
    password: z.string({ error: 'La contrasena debe ser texto' })
    .min(8, 'La contrasena debe tener al menos 8 caracteres')
    .max(32, 'La contrasena no puede superar los 32 caracteres')
    .regex(/[a-z]/, 'Debe incluir al menos una minuscula')
    .regex(/[A-Z]/, 'Debe incluir al menos una mayuscula')
    .regex(/[0-9]/, 'Debe incluir al menos un numero')
    .regex(/[^a-zA-Z0-9]/, 'Debe incluir al menos un caracter especial'),

    phone: z.string({ error: 'El telefono debe ser texto' })
        .min(7, 'El telefono debe tener al menos 7 digitos')
        .max(20, 'El telefono no puede superar los 20 caracteres'),

    // z.iso.date() exige el formato ISO YYYY-MM-DD, que es justo lo que espera
    // el tipo DATEONLY de la columna birth_date.
    birth_date: z.iso.date('La fecha debe tener formato YYYY-MM-DD'),

    // Las llaves foraneas deben ser UUID validos. Que el UUID EXISTA en la BD
    // ya no lo comprueba Zod: de eso se encarga la FOREIGN KEY de PostgreSQL.
    role_id: z.uuid('El rol debe ser un UUID valido'),

    // --- Campos que NO son columnas de Users ---
    // Con ellos el servicio crea la fila de Identifications...
    type_identification_id: z.uuid('El tipo de identificacion debe ser un UUID valido'),

    identification_number: z.string({ error: 'El numero de identificacion debe ser texto' })
        .min(1, 'El numero de identificacion es obligatorio'),

    // ...y la fila de AddressUsers.
    city_id: z.uuid('La ciudad debe ser un UUID valido'),

    address: z.string({ error: 'La direccion debe ser texto' })
        .min(1, 'La direccion es obligatoria')
});

// z.infer DERIVA el tipo de TypeScript a partir del esquema.
// Ventaja: el tipo y la validacion nunca se desincronizan, se escribe una sola
// definicion. Este tipo se usa como parametro en user.services.ts.
export type createUserData = z.infer<typeof createSchemaUser>;
