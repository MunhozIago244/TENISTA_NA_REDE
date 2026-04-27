import { z } from "zod";

export const createPostSchema = z.object({
  titulo: z.string().trim().min(5, "Titulo deve ter pelo menos 5 caracteres."),
  conteudo: z
    .string()
    .trim()
    .min(20, "Conteudo deve ter pelo menos 20 caracteres."),
});

// TODO ALUNOS - DESAFIO 3: adicionar categoria nas postagens.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#desafio-3
// Objetivo:
// Toda postagem deve informar uma categoria, como robotica, programacao,
// arte, ciencias ou matematica.
//
// Passo a passo:
// 1. Neste arquivo, adicione "categoria" ao createPostSchema.
// 2. Use z.enum() para limitar os valores permitidos.
// 3. No prisma/schema.prisma, crie um enum Categoria.
// 4. Adicione o campo categoria no model Post.
// 5. Rode uma migration do Prisma.
// 6. Atualize PostRepository.create para salvar a categoria.
// 7. Atualize toPublicPost em postService.ts para devolver a categoria.
// 8. Teste criando uma postagem com categoria valida.
// 9. Teste criando uma postagem com categoria invalida.
//
// Criterio de aceite:
// A API deve rejeitar categorias invalidas e listar a categoria nas respostas.

export const postIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const rejectPostSchema = z.object({
  feedback: z
    .string()
    .trim()
    .min(10, "Feedback deve ter pelo menos 10 caracteres."),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type RejectPostInput = z.infer<typeof rejectPostSchema>;
