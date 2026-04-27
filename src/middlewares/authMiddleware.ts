import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import type { Perfil, UsuarioAutenticado } from "../types/domain.js";

function isUsuarioAutenticado(payload: unknown): payload is UsuarioAutenticado {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const usuario = payload as Partial<UsuarioAutenticado>;

  return (
    typeof usuario.id === "number" &&
    typeof usuario.nome === "string" &&
    typeof usuario.email === "string" &&
    ["aluno", "professor", "coordenador"].includes(usuario.perfil ?? "")
  );
}

export function autenticarToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      erro: "Token nao enviado.",
    });
  }

  const [tipo, token] = authHeader.split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({
      erro: "Formato do token invalido. Use: Bearer SEU_TOKEN",
    });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    if (!isUsuarioAutenticado(payload)) {
      return res.status(401).json({
        erro: "Token invalido.",
      });
    }

    req.usuario = payload;
    return next();
  } catch {
    return res.status(401).json({
      erro: "Token invalido ou expirado.",
    });
  }
}

export function permitirPerfis(...perfisPermitidos: Perfil[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({
        erro: "Usuario nao autenticado.",
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        erro: "Voce nao tem permissao para acessar este recurso.",
      });
    }

    return next();
  };
}
