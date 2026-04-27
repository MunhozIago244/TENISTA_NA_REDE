import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import type { UsuarioAutenticado } from "../../types/domain.js";
import { HttpError } from "../../utils/httpError.js";
import type { LoginInput, RegisterInput } from "./authSchemas.js";
import type { UserRecord, UserRepository } from "../users/userRepository.js";

function toPublicUser(user: UserRecord): UsuarioAutenticado {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    perfil: user.perfil,
  };
}

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtSecret: string
  ) {}

  async register(input: RegisterInput) {
    const usuarioExistente = await this.userRepository.findByEmail(input.email);

    if (usuarioExistente) {
      throw new HttpError(409, "Este email ja esta cadastrado.");
    }

    const senhaCriptografada = await bcrypt.hash(input.senha, 10);

    const user = await this.userRepository.create({
      nome: input.nome,
      email: input.email,
      senha: senhaCriptografada,
      perfil: input.perfil,
    });

    // TODO ALUNOS - DESAFIO 2: cadastro por lista autorizada ou convite.
    // Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#desafio-2
    // Objetivo:
    // Nem todo visitante deve conseguir criar conta. A escola precisa controlar
    // quem pode entrar no sistema.
    //
    // Caminho sugerido:
    // 1. Criar uma nova tabela no Prisma chamada "allowed_emails" ou "invites".
    // 2. Essa tabela pode ter: id, email, perfil, usadoEm e criadoEm.
    // 3. Rodar uma migration do Prisma para criar a tabela no Supabase.
    // 4. Criar um repository para consultar se o email existe nessa tabela.
    // 5. Antes de criar o usuario, verificar se o email esta autorizado.
    // 6. Se nao estiver autorizado, retornar erro 403.
    // 7. Depois do cadastro, marcar o convite como usado.
    //
    // Pistas:
    // Pesquise no Prisma: model, findUnique, update e relation opcional.
    //
    // Criterio de aceite:
    // Um email nao autorizado deve receber erro 403.
    // Um email autorizado deve conseguir criar a conta apenas uma vez.

    return {
      mensagem: "Usuario cadastrado com sucesso.",
      usuario: toPublicUser(user),
    };
  }

  async login(input: LoginInput) {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new HttpError(401, "Email ou senha invalidos.");
    }

    const senhaCorreta = await bcrypt.compare(input.senha, user.senha);

    if (!senhaCorreta) {
      throw new HttpError(401, "Email ou senha invalidos.");
    }

    const usuario = toPublicUser(user);
    const token = jwt.sign(usuario, this.jwtSecret, {
      expiresIn: "2h",
    });

    return {
      mensagem: "Login realizado com sucesso.",
      token,
      usuario,
    };
  }
}
