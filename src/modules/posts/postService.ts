import type { UsuarioAutenticado } from "../../types/domain.js";
import { HttpError } from "../../utils/httpError.js";
import type { CreatePostInput } from "./postSchemas.js";
import type { PostRecord, PostRepository } from "./postRepository.js";

function toPublicPost(post: PostRecord) {
  return {
    id: post.id,
    titulo: post.titulo,
    conteudo: post.conteudo,
    status: post.status,
    feedback: post.feedback,
    criado_em: post.criadoEm,
    atualizado_em: post.atualizadoEm,
    autor_id: post.autorId,
    autor: post.autor.nome,
    email_autor: post.autor.email,
    perfil_autor: post.autor.perfil,
  };
}

export class PostService {
  constructor(private readonly postRepository: PostRepository) {}

  async criarPostagem(input: CreatePostInput, usuario: UsuarioAutenticado) {
    if (!["aluno", "professor"].includes(usuario.perfil)) {
      throw new HttpError(403, "Apenas alunos e professores podem criar postagem.");
    }

    const post = await this.postRepository.create({
      titulo: input.titulo,
      conteudo: input.conteudo,
      autorId: usuario.id,
    });

    // TODO ALUNOS - DESAFIO 4: criar regra anti-spam.
    // Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#desafio-4
    // Objetivo:
    // Evitar que um mesmo usuario envie muitas postagens no mesmo dia.
    //
    // Regra sugerida:
    // Cada aluno ou professor pode criar no maximo 3 postagens por dia.
    //
    // Passo a passo:
    // 1. Crie um metodo no PostRepository chamado countCreatedToday(autorId).
    // 2. No Prisma, pesquise como usar count com where.
    // 3. Monte uma data de inicio do dia e fim do dia.
    // 4. Conte quantas postagens do autor foram criadas nesse intervalo.
    // 5. Antes de criar uma nova postagem, chame esse metodo.
    // 6. Se o total for 3 ou mais, lance HttpError com status 429.
    // 7. Escreva um teste em postService.test.ts para validar essa regra.
    //
    // Criterio de aceite:
    // A quarta postagem do mesmo usuario no mesmo dia deve ser bloqueada.

    return {
      mensagem: "Postagem enviada para analise.",
      postagem: {
        id: post.id,
        titulo: post.titulo,
        conteudo: post.conteudo,
        autor_id: post.autorId,
        status: post.status,
      },
    };
  }

  async listarMinhasPostagens(usuario: UsuarioAutenticado) {
    const posts = await this.postRepository.findByAuthor(usuario.id);

    return {
      total: posts.length,
      postagens: posts.map(toPublicPost),
    };
  }

  async listarPostagensPublicas() {
    const posts = await this.postRepository.findPublic();

    return {
      total: posts.length,
      postagens: posts.map(toPublicPost),
    };
  }

  async listarPostagensPendentes() {
    const posts = await this.postRepository.findPending();

    return {
      total: posts.length,
      postagens: posts.map(toPublicPost),
    };
  }

  async aprovarPostagem(id: number) {
    const post = await this.postRepository.findById(id);

    if (!post) {
      throw new HttpError(404, "Postagem nao encontrada.");
    }

    const aprovada = await this.postRepository.approve(id);

    return {
      mensagem: "Postagem aprovada com sucesso.",
      postagem_id: aprovada.id,
      status: aprovada.status,
    };
  }

  async reprovarPostagem(id: number, feedback: string) {
    const post = await this.postRepository.findById(id);

    if (!post) {
      throw new HttpError(404, "Postagem nao encontrada.");
    }

    const reprovada = await this.postRepository.reject(id, feedback);

    return {
      mensagem: "Postagem reprovada com feedback.",
      postagem_id: reprovada.id,
      status: reprovada.status,
      feedback: reprovada.feedback,
    };
  }
}
