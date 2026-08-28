/**
 * =============================================================================
 * src/models/associations.ts  —  REGISTRO CENTRAL DE MODELOS
 * =============================================================================
 * Este archivo no define relaciones: cada modelo declara las suyas al final de
 * su propio archivo. Lo que hace es IMPORTARLOS TODOS en un solo punto.
 *
 * ?Para que sirve? app.ts hace `import './models/associations.js'` y con esa
 * unica linea obliga a Node a evaluar los 12 modelos al arrancar. Si no se
 * hiciera, un modelo que ninguna ruta importa directamente podria no estar
 * registrado en Sequelize y un `include` fallaria con
 * "X is not associated to Y".
 *
 * Se exporta un objeto con los modelos por comodidad, aunque en la practica
 * cada archivo los importa directamente.
 * =============================================================================
 */

import User from './user.model.js';
import Roles from './role.model.js';
import Identification from './identification.model.js';
import TypeIdentification from './type.identification.model.js';
import AddressUser from './address.model.js';
import Cities from './cities.model.js';
import Campus from './campus.model.js';
import Room from './room.model.js';
import Clan from './clan.model.js';
import CoderClan from './coderClan.model.js';
import Schedule from './schedule.model.js';
import TypeRoute from './type.route.model.js';


export default {User, Roles, Identification, TypeIdentification, AddressUser, Cities, Campus, Room, Clan, CoderClan, Schedule, TypeRoute};
