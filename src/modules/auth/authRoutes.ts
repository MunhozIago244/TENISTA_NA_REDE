import { Router } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import { login, register } from "./authController.js";
import { loginSchema, registerSchema } from "./authSchemas.js";

const router = Router();

router.post(
  "/register",
  validateRequest({ body: registerSchema }),
  asyncHandler(register)
);

router.post("/login", validateRequest({ body: loginSchema }), asyncHandler(login));

export default router;
