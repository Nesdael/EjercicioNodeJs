/**
 * =============================================================================
 * src/server.ts  —  PUNTO DE ENTRADA DE LA APLICACION
 * =============================================================================
 * Este es el archivo que se ejecuta primero (`npm run dev` -> tsx watch src/server.ts).
 *
 * Su unica responsabilidad es el "arranque":
 *   1. Verificar que la conexion a PostgreSQL funciona.
 *   2. Poner a Express a escuchar peticiones en un puerto.
 *
 * Nota de arquitectura: la definicion de la app (rutas, middlewares) NO vive aqui,
 * vive en `app.ts`. Separarlos permite importar `app` en tests sin levantar el
 * servidor real.
 * =============================================================================
 */

// `app` es la instancia de Express ya configurada con sus rutas y middlewares.
// La extension `.js` es obligatoria porque el proyecto usa ESM ("type": "module"
// en package.json): en tiempo de ejecucion el import se resuelve como JS.
import app from './app.js';

// `db` es la instancia de Sequelize (el ORM) conectada a PostgreSQL.
import db from './config/db.js'

// Se extrae el puerto de las variables de entorno (.env). Ojo: dotenv se carga
// dentro de config/db.js, por eso aqui process.env ya tiene los valores.
const {PORT} = process.env


/**
 * Funcion de arranque del servidor.
 * Es `async` porque `db.authenticate()` devuelve una promesa.
 */
async function starServer(){
    try {
        // authenticate() abre una conexion de prueba contra la base de datos.
        // Si las credenciales o el host estan mal, lanza error y no se levanta la API.
        await db.authenticate();
        console.log('DB online')

        // --- Sincronizacion automatica de esquema (DESACTIVADA a proposito) ---
        // db.sync({alter: true}) haria que Sequelize cree/modifique las tablas
        // segun los modelos. Aqui NO se usa porque el proyecto maneja el esquema
        // con MIGRACIONES (umzug), que es lo correcto en produccion: quedan
        // versionadas, son reversibles y no borran datos por sorpresa.
        // await db.sync({alter: true})
        // console.log('DB sincronizada')

        // Levanta el servidor HTTP. A partir de aqui la API acepta peticiones.
        app.listen(PORT, () => {
            console.log('Server running...')
        })
    } catch (error) {
        // Se relanza el error para que el proceso falle de forma visible.
        // (Una mejora seria: console.error(error) + process.exit(1) para un log claro.)
        throw error
    }
}

// Invocacion inmediata: al importarse este modulo, el servidor arranca.
starServer();
