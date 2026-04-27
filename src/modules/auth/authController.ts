import type { Request, Response } from "express";

import { env } from "../../config/env.js";
import { PrismaUserRepository } from "../users/userRepository.js";
import { AuthService } from "./authService.js";

const authService = new AuthService(
  new PrismaUserRepository(),
  env.JWT_SECRET
);

export async function register(req: Request, res: Response) {
  const result = await authService.register(req.body);
  return res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const result = await authService.login(req.body);
  return res.json(result);
}
