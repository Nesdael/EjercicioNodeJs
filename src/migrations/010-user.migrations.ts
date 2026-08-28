/**
 * =============================================================================
 * MIGRACION 010 — Tabla `Users`
 * =============================================================================
 * Tabla central. Concentra tres FOREIGN KEYS:
 *   role_id            -> Roles            (N a 1)
 *   identification_id  -> Identifications  (1 a 1, por el UNIQUE)
 *   address_user_id    -> AddressUsers     (1 a 1, por el UNIQUE)
 *
 * Es la unica tabla con `createdAt` / `updatedAt`, porque su modelo declara
 * `timestamps: true`. Se definen aqui de forma explicita ya que las migraciones
 * no heredan esa opcion del modelo.
 * =============================================================================
 */

import { DataTypes, type QueryInterface } from "sequelize";

export async function up({context}: {context: QueryInterface}) {
    await context.createTable('Users', {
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
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    birth_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    role_id: {
      type: DataTypes.UUID,
      references: { model: 'Roles', key: 'id' },
      allowNull: false,
    },
    identification_id: {
      type: DataTypes.UUID,
      references: { model: 'Identifications', key: 'id' },
      allowNull: false,
      unique: true,
    },
    address_user_id: {
      type: DataTypes.UUID,
      references: { model: 'AddressUsers', key: 'id' },
      allowNull: false,
      unique: true,
    },
    createdAt:{
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt:{
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
        })
};

export async function down({context}: {context: QueryInterface}){
    await context.dropTable('Users')
};