import { describe, expect, it } from "vitest";

import { PostService } from "./postService.js";
import type {
  CreatePostData,
  PostRecord,
  PostRepository,
} from "./postRepository.js";

class InMemoryPostRepository implements PostRepository {
  private posts: PostRecord[] = [];
  private nextId = 1;

  async create(data: CreatePostData): Promise<PostRecord> {
    const post: PostRecord = {
      id: this.nextId,
      titulo: data.titulo,
      conteudo: data.conteudo,
      autorId: data.autorId,
      status: "pendente",
      feedback: null,
      criadoEm: new Date("2026-04-27T12:00:00.000Z"),
      atualizadoEm: new Date("2026-04-27T12:00:00.000Z"),
      autor: {
        nome: "Ana Souza",
        email: "ana@escola.com",
        perfil: "aluno",
      },
    };

    this.nextId += 1;
    this.posts.push(post);
    return post;
  }

  async findById(id: number): Promise<PostRecord | null> {
    return this.posts.find((post) => post.id === id) ?? null;
  }

  async findPublic(): Promise<PostRecord[]> {
    return this.posts.filter((post) => post.status === "aprovado");
  }

  async findByAuthor(autorId: number): Promise<PostRecord[]> {
    return this.posts.filter((post) => post.autorId === autorId);
  }

  async findPending(): Promise<PostRecord[]> {
    return this.posts.filter((post) => post.status === "pendente");
  }

  async approve(id: number): Promise<PostRecord> {
    const post = await this.findById(id);
    if (!post) {
      throw new Error("Postagem nao encontrada.");
    }

    post.status = "aprovado";
    post.feedback = null;
    post.atualizadoEm = new Date("2026-04-27T13:00:00.000Z");
    return post;
  }

  async reject(id: number, feedback: string): Promise<PostRecord> {
    const post = await this.findById(id);
    if (!post) {
      throw new Error("Postagem nao encontrada.");
    }

    post.status = "reprovado";
    post.feedback = feedback;
    post.atualizadoEm = new Date("2026-04-27T13:00:00.000Z");
    return post;
  }
}

describe("PostService", () => {
  it("cria postagem pendente para aluno ou professor", async () => {
    const service = new PostService(new InMemoryPostRepository());

    const result = await service.criarPostagem(
      {
        titulo: "Projeto de Robotica Educacional",
        conteudo:
          "Este trabalho apresenta sensores, motores e programacao para resolver problemas reais.",
      },
      {
        id: 1,
        nome: "Ana Souza",
        email: "ana@escola.com",
        perfil: "aluno",
      }
    );

    expect(result.postagem).toMatchObject({
      id: 1,
      autor_id: 1,
      status: "pendente",
    });
  });

  it("aprova postagem existente e faz ela aparecer como publica", async () => {
    const repository = new InMemoryPostRepository();
    const service = new PostService(repository);

    const criada = await service.criarPostagem(
      {
        titulo: "Feira de Ciencias",
        conteudo:
          "Relato completo da feira de ciencias com apresentacao dos experimentos realizados.",
      },
      {
        id: 2,
        nome: "Professor Carlos",
        email: "carlos@escola.com",
        perfil: "professor",
      }
    );

    await service.aprovarPostagem(criada.postagem.id);
    const publicas = await service.listarPostagensPublicas();

    expect(publicas.total).toBe(1);
    expect(publicas.postagens[0]).toMatchObject({
      id: criada.postagem.id,
      status: "aprovado",
    });
  });
});
