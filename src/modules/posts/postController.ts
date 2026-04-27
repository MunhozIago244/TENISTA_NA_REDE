import type { Request, Response } from "express";

import { HttpError } from "../../utils/httpError.js";
import { PrismaPostRepository } from "./postRepository.js";
import { PostService } from "./postService.js";

const postService = new PostService(new PrismaPostRepository());

function getUsuario(req: Request) {
  if (!req.usuario) {
    throw new HttpError(401, "Usuario nao autenticado.");
  }

  return req.usuario;
}

export async function criarPostagem(req: Request, res: Response) {
  const result = await postService.criarPostagem(req.body, getUsuario(req));
  return res.status(201).json(result);
}

export async function listarMinhasPostagens(req: Request, res: Response) {
  const result = await postService.listarMinhasPostagens(getUsuario(req));
  return res.json(result);
}

export async function listarPostagensPublicas(req: Request, res: Response) {
  const result = await postService.listarPostagensPublicas();
  return res.json(result);
}

export async function listarPostagensPendentes(req: Request, res: Response) {
  const result = await postService.listarPostagensPendentes();
  return res.json(result);
}

export async function aprovarPostagem(req: Request, res: Response) {
  const result = await postService.aprovarPostagem(Number(req.params.id));
  return res.json(result);
}

export async function reprovarPostagem(req: Request, res: Response) {
  const result = await postService.reprovarPostagem(
    Number(req.params.id),
    req.body.feedback
  );

  return res.json(result);
}
