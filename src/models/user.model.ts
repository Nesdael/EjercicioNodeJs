/**
 * =============================================================================
 * src/models/user.model.ts  —  MODELO: Users
 * =============================================================================
 * Tabla central del sistema. Una misma tabla guarda admins, team leaders y
 * coders; lo que los diferencia es `role_id` (patron "single table" con rol).
 *
 * Relaciones 1 a 1 (por eso las FK son UNIQUE):
 *   - identification_id -> Identifications
 *   - address_user_id   -> AddressUsers
 * Relacion N a 1:
 *   - role_id -> Roles
 *
 * Seguridad: la contrasena NUNCA se guarda en texto plano; los hooks la hashean
 * con bcrypt antes de insertar y antes de actualizar.
 * =============================================================================
 */

import { DataTypes, Model } from "sequelize";
import db from "../config/db.js";
import Roles from "./role.model.js";
import Identification from "./identification.model.js";
import AddressUser from "./address.model.js";
import bcrypt from "bcrypt";

class User extends Model {
  declare id: string;
  declare first_name: string;
  declare last_name: string;
  declare email: string;
  declare password: string;      // siempre almacenada como hash bcrypt
  declare phone: string;
  declare birth_date: Date;
  declare is_active: boolean;    // borrado logico (soft delete)
  declare role_id: string;
  declare identification_id: string;
  declare address_user_id: string;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,       // el email es la credencial de login, no puede repetirse
      validate: {
        isEmail: true,    // validacion de formato a nivel de ORM
      },
    },
    password: {
      type: DataTypes.STRING,  // guarda el hash (~60 caracteres), no la clave real
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),  // string para admitir '+57', espacios, etc.
      allowNull: false,
    },
    birth_date: {
      type: DataTypes.DATEONLY,   // solo fecha (YYYY-MM-DD), sin hora ni zona horaria
      allowNull: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      // BORRADO LOGICO: en vez de eliminar filas (lo que romperia las FK de
      // Clans y CoderClans) se desactiva el usuario. El endpoint
      // PATCH /api/users/status/:id alterna este valor.
    },
    role_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    identification_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,   // UNIQUE => convierte la relacion en 1 a 1
    },
    address_user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,   // idem: una direccion pertenece a un solo usuario
    },
  },
  {
    sequelize: db,
    // Unico modelo del proyecto con timestamps: interesa auditar cuando se creo
    // y actualizo un usuario. Por eso la migracion 010 define createdAt/updatedAt.
    timestamps: true,
    tableName: 'Users'
  },
);

// HOOK beforeCreate: se ejecuta justo antes del INSERT.
// 1. Normaliza el email a minusculas (evita "Ana@x.com" vs "ana@x.com").
// 2. Hashea la contrasena con bcrypt y 10 "salt rounds" (coste de computo).
//    Al vivir en el modelo, cualquier ruta que cree usuarios queda protegida:
//    es imposible olvidarse de hashear.
User.beforeCreate(async (user) => {
  user.email = user.email.toLowerCase();
  user.password = await bcrypt.hash(user.password, 10);
});

// HOOK beforeUpdate: se ejecuta antes de cada UPDATE.
// El `user.changed('password')` es la pieza clave: pregunta si ESA columna viene
// modificada en esta operacion. Sin esa guarda se re-hashearia el hash ya
// guardado en cada actualizacion (por ejemplo, al cambiar el estado is_active),
// y la contrasena del usuario quedaria invalidada.
User.beforeUpdate(async (user) => {
  if (user.email) user.email = user.email.toLowerCase();
  if(user.changed('password')){
    user.password = await bcrypt.hash(user.password, 10);
  }
});

// Un usuario pertenece a un rol, a una identificacion y a una direccion.
User.belongsTo(Roles, { foreignKey: "role_id" });
User.belongsTo(Identification, { foreignKey: "identification_id" });
User.belongsTo(AddressUser, { foreignKey: "address_user_id" });

export default User;
