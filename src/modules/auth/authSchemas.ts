import { z } from "zod";

export const registerSchema = z.object({
  nome: z.string().trim().min(3, "Nome deve ter pelo menos 3 caracteres."),
  email: z.string().trim().email("Email invalido.").toLowerCase(),
  senha: z.string().min(6, "Senha deve ter pelo menos 6 caracteres."),
  perfil: z.enum(["aluno", "professor", "coordenador"]),
});

// TODO ALUNOS - DESAFIO 1: validar dominio de email escolar.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#desafio-1
// Objetivo:
// O cadastro deve aceitar apenas emails institucionais, por exemplo
// "ana@aluno.educacao.gov.br".
//
// Onde mexer:
// 1. Comece neste arquivo, no campo "email" do registerSchema.
// 2. Pesquise na documentacao do Zod como usar .refine().
// 3. Crie uma regra que verifique se o email termina com "@aluno.educacao.gov.br".
// 4. Defina uma mensagem de erro clara, como:
//    "Use seu email institucional da escola."
//
// Como testar:
// 1. Tente cadastrar "ana@gmail.com" no Postman/Thunder Client.
// 2. A API deve responder 400.
// 3. Tente cadastrar "ana@aluno.educacao.gov.br".
// 4. A API deve permitir o cadastro se os outros campos estiverem validos.
//
// Criterio de aceite:
// Emails fora do dominio escolar nao podem criar conta.

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalido.").toLowerCase(),
  senha: z.string().min(1, "Senha e obrigatoria."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
