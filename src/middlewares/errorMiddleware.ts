import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import { isHttpError } from "../utils/httpError.js";

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    return next(error);
  }

  if (isHttpError(error)) {
    return res.status(error.statusCode).json({
      erro: error.message,
    });
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      erro: "Dados invalidos.",
      detalhes: error.flatten().fieldErrors,
    });
  }

  console.error(error);

  return res.status(500).json({
    erro: "Erro interno do servidor.",
  });
}
