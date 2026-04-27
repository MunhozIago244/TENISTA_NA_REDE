CREATE TYPE "Perfil" AS ENUM ('aluno', 'professor', 'coordenador');

CREATE TYPE "PostStatus" AS ENUM ('pendente', 'aprovado', 'reprovado');

CREATE TABLE "users" (
  "id" SERIAL PRIMARY KEY,
  "nome" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "senha" TEXT NOT NULL,
  "perfil" "Perfil" NOT NULL,
  "criado_em" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "posts" (
  "id" SERIAL PRIMARY KEY,
  "titulo" TEXT NOT NULL,
  "conteudo" TEXT NOT NULL,
  "autor_id" INTEGER NOT NULL,
  "status" "PostStatus" NOT NULL DEFAULT 'pendente',
  "feedback" TEXT,
  "criado_em" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "atualizado_em" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "posts_autor_id_fkey"
    FOREIGN KEY ("autor_id") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "users_perfil_idx" ON "users"("perfil");
CREATE INDEX "posts_status_criado_em_idx" ON "posts"("status", "criado_em");
CREATE INDEX "posts_autor_id_criado_em_idx" ON "posts"("autor_id", "criado_em");
