/**
 * =============================================================================
 * src/routes/auth.routes.ts  —  RUTAS DE AUTENTICACION
 * =============================================================================
 * Endpoint publico: no lleva verifyToken, porque es justo el que entrega el
 * token. Protegerlo dejaria a los usuarios sin forma de iniciar sesion.
 *
 *   POST /api/login   body: { email, password }   ->   { token }
 *
 * El '/' de aqui se combina con el prefijo '/login' de index.routes.ts.
 * =============================================================================
 */

import { Router } from "express";
import { loginController } from "../controllers/auth.controller.js";

const router = Router();

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Iniciar sesion
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Login'
 *     responses:
 *       200:
 *         description: Token generado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2NWYxYTJiIn0.abc123
 *       401:
 *         description: Credenciales invalidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Credenciales invalidas
 */
router.post("/", loginController)

export default router;
