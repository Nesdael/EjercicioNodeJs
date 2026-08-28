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

router.post("/", loginController)

export default router;
