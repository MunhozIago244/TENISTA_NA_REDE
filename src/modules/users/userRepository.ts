import { Perfil as PrismaPerfil } from "../../generated/prisma/enums.js";

import { prisma } from "../../config/prisma.js";
import type { Perfil } from "../../types/domain.js";

export type UserRecord = {
  id: number;
  nome: string;
  email: string;
  senha: string;
  perfil: Perfil;
  criadoEm: Date;
};

export type CreateUserData = {
  nome: string;
  email: string;
  senha: string;
  perfil: Perfil;
};

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  create(data: CreateUserData): Promise<UserRecord>;
}

const prismaPerfilByDomain: Record<Perfil, PrismaPerfil> = {
  aluno: PrismaPerfil.ALUNO,
  professor: PrismaPerfil.PROFESSOR,
  coordenador: PrismaPerfil.COORDENADOR,
};

const domainPerfilByPrisma: Record<PrismaPerfil, Perfil> = {
  [PrismaPerfil.ALUNO]: "aluno",
  [PrismaPerfil.PROFESSOR]: "professor",
  [PrismaPerfil.COORDENADOR]: "coordenador",
};

function toUserRecord(user: {
  id: number;
  nome: string;
  email: string;
  senha: string;
  perfil: PrismaPerfil;
  criadoEm: Date;
}): UserRecord {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    senha: user.senha,
    perfil: domainPerfilByPrisma[user.perfil],
    criadoEm: user.criadoEm,
  };
}

export class PrismaUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    return user ? toUserRecord(user) : null;
  }

  async create(data: CreateUserData): Promise<UserRecord> {
    const user = await prisma.user.create({
      data: {
        nome: data.nome,
        email: data.email,
        senha: data.senha,
        perfil: prismaPerfilByDomain[data.perfil],
      },
    });

    return toUserRecord(user);
  }
}
