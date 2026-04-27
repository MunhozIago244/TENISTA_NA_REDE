import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";

import { AuthService } from "./authService.js";
import type {
  CreateUserData,
  UserRecord,
  UserRepository,
} from "../users/userRepository.js";

class InMemoryUserRepository implements UserRepository {
  private users: UserRecord[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(data: CreateUserData): Promise<UserRecord> {
    const user: UserRecord = {
      id: this.nextId,
      nome: data.nome,
      email: data.email,
      senha: data.senha,
      perfil: data.perfil,
      criadoEm: new Date("2026-04-27T12:00:00.000Z"),
    };

    this.nextId += 1;
    this.users.push(user);
    return user;
  }
}

describe("AuthService", () => {
  it("cadastra usuario com senha criptografada e sem devolver a senha", async () => {
    const repository = new InMemoryUserRepository();
    const service = new AuthService(repository, "segredo_teste");

    const result = await service.register({
      nome: "Ana Souza",
      email: "ana@escola.com",
      senha: "123456",
      perfil: "aluno",
    });

    const savedUser = await repository.findByEmail("ana@escola.com");

    expect(result.usuario).toEqual({
      id: 1,
      nome: "Ana Souza",
      email: "ana@escola.com",
      perfil: "aluno",
    });
    expect(savedUser?.senha).not.toBe("123456");
    await expect(bcrypt.compare("123456", savedUser?.senha ?? "")).resolves.toBe(
      true
    );
  });

  it("gera token JWT no login com credenciais validas", async () => {
    const repository = new InMemoryUserRepository();
    const service = new AuthService(repository, "segredo_teste");

    await service.register({
      nome: "Coordenadora Marina",
      email: "marina@escola.com",
      senha: "123456",
      perfil: "coordenador",
    });

    const result = await service.login({
      email: "marina@escola.com",
      senha: "123456",
    });

    const payload = jwt.verify(result.token, "segredo_teste");

    expect(result.usuario.perfil).toBe("coordenador");
    expect(payload).toMatchObject({
      id: 1,
      email: "marina@escola.com",
      perfil: "coordenador",
    });
  });
});
