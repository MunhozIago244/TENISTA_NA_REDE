import {
  Perfil as PrismaPerfil,
  PostStatus as PrismaPostStatus,
} from "../../generated/prisma/enums.js";

import { prisma } from "../../config/prisma.js";
import type { Perfil, PostStatus } from "../../types/domain.js";

export type PostRecord = {
  id: number;
  titulo: string;
  conteudo: string;
  autorId: number;
  status: PostStatus;
  feedback: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
  autor: {
    nome: string;
    email?: string;
    perfil: Perfil;
  };
};

export type CreatePostData = {
  titulo: string;
  conteudo: string;
  autorId: number;
};

export interface PostRepository {
  create(data: CreatePostData): Promise<PostRecord>;
  findById(id: number): Promise<PostRecord | null>;
  findPublic(): Promise<PostRecord[]>;
  findByAuthor(autorId: number): Promise<PostRecord[]>;
  findPending(): Promise<PostRecord[]>;
  approve(id: number): Promise<PostRecord>;
  reject(id: number, feedback: string): Promise<PostRecord>;
}

const prismaPerfilByDomain: Record<PrismaPerfil, Perfil> = {
  [PrismaPerfil.ALUNO]: "aluno",
  [PrismaPerfil.PROFESSOR]: "professor",
  [PrismaPerfil.COORDENADOR]: "coordenador",
};

const domainStatusByPrisma: Record<PrismaPostStatus, PostStatus> = {
  [PrismaPostStatus.PENDENTE]: "pendente",
  [PrismaPostStatus.APROVADO]: "aprovado",
  [PrismaPostStatus.REPROVADO]: "reprovado",
};

type PrismaPostWithAuthor = {
  id: number;
  titulo: string;
  conteudo: string;
  autorId: number;
  status: PrismaPostStatus;
  feedback: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
  autor: {
    nome: string;
    email: string;
    perfil: PrismaPerfil;
  };
};

function toPostRecord(post: PrismaPostWithAuthor): PostRecord {
  return {
    id: post.id,
    titulo: post.titulo,
    conteudo: post.conteudo,
    autorId: post.autorId,
    status: domainStatusByPrisma[post.status],
    feedback: post.feedback,
    criadoEm: post.criadoEm,
    atualizadoEm: post.atualizadoEm,
    autor: {
      nome: post.autor.nome,
      email: post.autor.email,
      perfil: prismaPerfilByDomain[post.autor.perfil],
    },
  };
}

const postInclude = {
  autor: {
    select: {
      nome: true,
      email: true,
      perfil: true,
    },
  },
};

export class PrismaPostRepository implements PostRepository {
  async create(data: CreatePostData): Promise<PostRecord> {
    const post = await prisma.post.create({
      data: {
        titulo: data.titulo,
        conteudo: data.conteudo,
        autorId: data.autorId,
        status: PrismaPostStatus.PENDENTE,
      },
      include: postInclude,
    });

    return toPostRecord(post);
  }

  async findById(id: number): Promise<PostRecord | null> {
    const post = await prisma.post.findUnique({
      where: { id },
      include: postInclude,
    });

    return post ? toPostRecord(post) : null;
  }

  async findPublic(): Promise<PostRecord[]> {
    const posts = await prisma.post.findMany({
      where: { status: PrismaPostStatus.APROVADO },
      orderBy: { criadoEm: "desc" },
      include: postInclude,
    });

    return posts.map(toPostRecord);
  }

  async findByAuthor(autorId: number): Promise<PostRecord[]> {
    const posts = await prisma.post.findMany({
      where: { autorId },
      orderBy: { criadoEm: "desc" },
      include: postInclude,
    });

    return posts.map(toPostRecord);
  }

  async findPending(): Promise<PostRecord[]> {
    const posts = await prisma.post.findMany({
      where: { status: PrismaPostStatus.PENDENTE },
      orderBy: { criadoEm: "asc" },
      include: postInclude,
    });

    return posts.map(toPostRecord);
  }

  async approve(id: number): Promise<PostRecord> {
    const post = await prisma.post.update({
      where: { id },
      data: {
        status: PrismaPostStatus.APROVADO,
        feedback: null,
      },
      include: postInclude,
    });

    return toPostRecord(post);
  }

  async reject(id: number, feedback: string): Promise<PostRecord> {
    const post = await prisma.post.update({
      where: { id },
      data: {
        status: PrismaPostStatus.REPROVADO,
        feedback,
      },
      include: postInclude,
    });

    return toPostRecord(post);
  }
}
