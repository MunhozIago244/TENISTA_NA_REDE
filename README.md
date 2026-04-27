# Backend Blog Escolar

Backend didatico e profissionalizado para uma plataforma de blog escolar.

O projeto agora usa uma base mais proxima de mercado:

- Node.js
- TypeScript
- Express 5
- Supabase PostgreSQL
- Prisma 7
- Zod
- JWT
- bcryptjs
- Vitest

## Objetivo

Criar uma API onde alunos e professores podem enviar postagens escolares e coordenadores podem aprovar, reprovar e enviar feedback.

## Regras de negocio

- Alunos e professores podem criar postagens.
- Toda postagem nova entra com status `pendente`.
- Apenas coordenadores podem listar pendencias.
- Apenas coordenadores podem aprovar ou reprovar postagens.
- Postagens aprovadas aparecem em `GET /posts/publicos`.
- Postagens reprovadas recebem feedback.
- Senhas sao armazenadas com hash usando `bcryptjs`.
- Rotas privadas exigem JWT no formato `Bearer TOKEN`.

## Estrutura

```txt
backend-blog-escolar/
|
+-- prisma/
|   +-- schema.prisma
|   +-- config via prisma.config.ts
|   +-- migrations/
+-- src/
|   +-- app.ts
|   +-- server.ts
|   +-- config/
|   |   +-- env.ts
|   |   +-- prisma.ts
|   +-- middlewares/
|   +-- modules/
|   |   +-- auth/
|   |   +-- posts/
|   |   +-- users/
|   +-- routes/
|   +-- types/
|   +-- utils/
+-- .env.example
+-- package.json
+-- tsconfig.json
```

## Configuracao do Supabase

1. Crie um projeto no Supabase.
2. Copie a connection string do banco PostgreSQL.
3. Crie um arquivo `.env` baseado em `.env.example`.
4. Preencha `DATABASE_URL` e `DIRECT_URL`.

Exemplo:

```env
PORT=3000
JWT_SECRET=chave_super_secreta_da_turma
DATABASE_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:senha@db.seu-projeto.supabase.co:5432/postgres
```

Para aula, explique que:

- `DATABASE_URL` conecta a API ao banco.
- `DIRECT_URL` e usada pelo Prisma Migrate.
- Em projeto real, essas chaves nao devem ir para o GitHub.

## Instalar e preparar

```bash
npm install
npm run prisma:generate
```

## Criar tabelas no Supabase

Depois de configurar o `.env` com a URL real do Supabase:

```bash
npm run prisma:deploy
```

Durante desenvolvimento local com banco configurado:

```bash
npm run prisma:migrate -- --name init
```

## Rodar o projeto

```bash
npm run dev
```

API:

```txt
http://localhost:3000
```

## Testes e build

```bash
npm test
npm run build
```

Os testes atuais validam regras de autenticacao e postagens sem depender de um banco real. Isso permite praticar testes de regra de negocio antes de conectar no Supabase.

## Rotas

### Status

```txt
GET /
GET /status
GET /sobre
GET /equipe
```

### Autenticacao

```txt
POST /auth/register
POST /auth/login
```

### Postagens

```txt
GET /posts/publicos
POST /posts
GET /posts/meus
GET /posts/pendentes
PUT /posts/:id/aprovar
PUT /posts/:id/reprovar
```

### Projetos e midias

Estas rotas ja estao registradas no Express, mas retornam `501` enquanto os
alunos nao implementarem repository, service, controller, schemas e models.

```txt
POST /projects
GET /projects/meus
GET /projects/publicos
GET /projects/pendentes
PUT /projects/:id/aprovar
PUT /projects/:id/reprovar
POST /projects/:id/media/upload-url
POST /projects/:id/media/confirm
GET /projects/:id/media/:mediaId/url
DELETE /projects/:id/media/:mediaId
```

Arquivo das atividades:

```txt
src/modules/projects/projectRoutes.ts
```

Cada rota contem um bloco `TODO ALUNOS` com objetivo, regras, passos e
criterio de aceite.

Guia mastigado para execucao pelos alunos:

```txt
docs/GUIA_ATIVIDADES_ALUNOS.md
```

## Exemplos

### Criar aluno

```http
POST http://localhost:3000/auth/register
Content-Type: application/json
```

```json
{
  "nome": "Ana Souza",
  "email": "ana@escola.com",
  "senha": "123456",
  "perfil": "aluno"
}
```

### Login

```http
POST http://localhost:3000/auth/login
Content-Type: application/json
```

```json
{
  "email": "ana@escola.com",
  "senha": "123456"
}
```

### Criar postagem

```http
POST http://localhost:3000/posts
Authorization: Bearer TOKEN_DO_ALUNO
Content-Type: application/json
```

```json
{
  "titulo": "Projeto de Robotica Educacional",
  "conteudo": "Este trabalho apresenta sensores, motores e programacao para resolver problemas reais."
}
```

### Aprovar postagem

```http
PUT http://localhost:3000/posts/1/aprovar
Authorization: Bearer TOKEN_DO_COORDENADOR
```

### Reprovar postagem

```http
PUT http://localhost:3000/posts/1/reprovar
Authorization: Bearer TOKEN_DO_COORDENADOR
Content-Type: application/json
```

```json
{
  "feedback": "Revise a ortografia e adicione mais detalhes sobre os materiais utilizados."
}
```

## Atividade investigativa para os alunos

O codigo contem comentarios `TODO ALUNOS`.

Peca para a turma pesquisar no projeto:

```bash
rg "TODO ALUNOS" src
```

Eles devem encontrar pontos de evolucao como:

- Validar dominio de email escolar com Zod.
- Criar cadastro por convite ou lista pre-autorizada.
- Adicionar categoria nas postagens.
- Criar regra anti-spam por quantidade de postagens por dia.
- Permitir edicao de postagem reprovada.
- Criar rota administrativa para listar todas as postagens.
- Criar o modulo completo de projetos escolares.
- Conectar projetos ao Supabase Storage para imagens e videos.

Cada bloco `TODO ALUNOS` dentro do codigo tem:

- objetivo da funcionalidade;
- arquivo onde o aluno deve comecar;
- passos de implementacao;
- pistas do que pesquisar;
- criterio de aceite para saber se terminou.

Para alunos iniciantes, use o guia completo:

```txt
docs/GUIA_ATIVIDADES_ALUNOS.md
```

Sugestao de divisao por grupos:

- Grupo 1: dominio de email escolar.
- Grupo 2: cadastro por convite.
- Grupo 3: categoria de postagem.
- Grupo 4: regra anti-spam.
- Grupo 5: edicao de postagem reprovada.
- Grupo 6: painel administrativo de postagens.

## Checklist de entrega

```txt
[ ] O projeto roda com npm run dev
[ ] O Prisma Client gera sem erro
[ ] As migrations foram aplicadas no Supabase
[ ] A rota /status funciona
[ ] E possivel cadastrar usuario
[ ] E possivel fazer login
[ ] O token JWT e gerado
[ ] Aluno consegue criar postagem
[ ] Professor consegue criar postagem
[ ] Coordenador consegue listar pendencias
[ ] Coordenador consegue aprovar postagem
[ ] Coordenador consegue reprovar com feedback
[ ] Postagem aprovada aparece em /posts/publicos
[ ] npm test passa
[ ] npm run build passa
[ ] O README esta preenchido
```

## Professor

Iago
