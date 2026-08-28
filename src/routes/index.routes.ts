/**
 * =============================================================================
 * src/routes/index.routes.ts  —  ENRUTADOR PRINCIPAL
 * =============================================================================
 * Punto unico donde se ensamblan todos los enrutadores del proyecto.
 * app.ts lo monta bajo /api, asi que el prefijo final de cada grupo es:
 *
 *   /api/coderclans             asignaciones coder <-> clan
 *   /api/login                  autenticacion (obtener JWT)
 *   /api/users                  usuarios (protegido con JWT)
 *   /api/campuses               sedes
 *   /api/cities                 ciudades (catalogo)
 *   /api/roles                  roles (catalogo)
 *   /api/rooms                  salones
 *   /api/type-identifications   tipos de documento (catalogo)
 *   /api/type-routes            rutas basica/avanzada (catalogo)
 *   /api/schedules              jornadas am/pm (catalogo)
 *   /api/clans                  clanes
 *
 * Ventaja de este patron: app.ts solo conoce un router, y agregar un modulo
 * nuevo se reduce a dos lineas aqui (el import y el router.use).
 *
 * El orden de los router.use no importa mientras los prefijos sean distintos:
 * Express solo entra al enrutador cuyo prefijo coincide con la URL.
 * =============================================================================
 */

import express from 'express';
import userRoutes from './user.routes.js';
import campusRoutes from './campus.routes.js';
import citiesRoutes from './cities.routes.js';
import roleRoutes from './role.routes.js';
import roomRoutes from './room.routes.js';
import typeIdentificationRoutes from './type.identification.routes.js';
import typeRouteRoutes from './type.route.routes.js';
import scheduleRoutes from './schedule.routes.js';
import clanRoutes from './clan.routes.js';
import authRoutes  from './auth.routes.js';
import coderClanRouter from '../routes/coderClan.routes.js';


const router = express.Router()

router.use('/coderclans', coderClanRouter)
router.use('/login', authRoutes)
router.use('/users', userRoutes);
router.use('/campuses', campusRoutes);
router.use('/cities', citiesRoutes);
router.use('/roles', roleRoutes);
router.use('/rooms', roomRoutes);
router.use('/type-identifications', typeIdentificationRoutes);
router.use('/type-routes', typeRouteRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/clans', clanRoutes);

export default router;
