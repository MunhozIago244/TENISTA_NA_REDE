# Guia de Atividades dos Alunos

Este guia existe para ajudar quem ainda nao sabe bem por onde comecar.

A regra da turma e:

```txt
1. Encontrar o TODO ALUNOS no codigo.
2. Ler o desafio neste guia.
3. Copiar o padrao de uma funcionalidade que ja existe.
4. Adaptar aos poucos.
5. Testar no Postman/Thunder Client.
6. Rodar npm test e npm run build.
```

## Antes de comecar

Rode estes comandos:

```bash
npm install
npm run prisma:generate
npm test
npm run build
```

Se algum comando falhar antes de voce alterar o codigo, avise o professor.

## Como copiar um padrao existente

Quando for criar uma funcionalidade nova, nao comece do zero.

Use o modulo de postagens como exemplo:

```txt
src/modules/posts/postSchemas.ts      -> validacao com Zod
src/modules/posts/postRepository.ts   -> acesso ao banco com Prisma
src/modules/posts/postService.ts      -> regra de negocio
src/modules/posts/postController.ts   -> entrada/saida HTTP
src/modules/posts/postRoutes.ts       -> rotas Express
src/modules/posts/postService.test.ts -> testes de regra
```

Ordem recomendada para qualquer funcionalidade:

```txt
1. Schema
2. Repository
3. Service
4. Controller
5. Route
6. Teste manual
7. Teste automatizado
8. Build
```

Exemplo de rota ja pronta para copiar:

```ts
router.post(
  "/",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  validateRequest({ body: createPostSchema }),
  asyncHandler(criarPostagem)
);
```

Esse exemplo mostra:

```txt
autenticarToken      -> exige login
permitirPerfis       -> limita quem pode acessar
validateRequest      -> valida body, params ou query
asyncHandler         -> evita try/catch repetido em controller
criarPostagem        -> controller que chama o service
```

## Como testar no Postman ou Thunder Client

Para rotas privadas:

```txt
1. Criar usuario em POST /auth/register
2. Fazer login em POST /auth/login
3. Copiar o token
4. Na rota privada, adicionar header:
   Authorization: Bearer TOKEN_AQUI
```

Sempre teste:

```txt
1. Caso feliz: dados corretos
2. Sem token
3. Token de perfil errado
4. Dados invalidos
5. Id inexistente, quando houver :id
```

## Desafio 1

Validar dominio de email escolar.

Arquivo para comecar:

```txt
src/modules/auth/authSchemas.ts
```

Objetivo:

```txt
O cadastro deve aceitar apenas emails terminados em @aluno.educacao.gov.br.
```

Padrao para copiar:

O arquivo ja tem este campo:

```ts
email: z.string().trim().email("Email invalido.").toLowerCase(),
```

O aluno deve pesquisar `zod refine` e transformar esse campo em uma validacao
mais especifica.

Passo a passo:

```txt
1. Abra src/modules/auth/authSchemas.ts.
2. Localize registerSchema.
3. Localize o campo email.
4. Pesquise: "Zod refine string validation".
5. Adicione uma regra depois de toLowerCase().
6. A regra deve verificar se o email termina com @aluno.educacao.gov.br.
7. A mensagem deve explicar o problema para o usuario.
8. Salve o arquivo.
9. Rode npm test.
10. Rode npm run build.
```

Teste manual:

```json
{
  "nome": "Ana Souza",
  "email": "ana@gmail.com",
  "senha": "123456",
  "perfil": "aluno"
}
```

Resultado esperado:

```txt
Status 400
Mensagem dizendo que precisa usar email institucional
```

Depois teste:

```json
{
  "nome": "Ana Souza",
  "email": "ana@aluno.educacao.gov.br",
  "senha": "123456",
  "perfil": "aluno"
}
```

Resultado esperado:

```txt
Cadastro permitido se o email ainda nao existir
```

## Desafio 2

Cadastro por lista autorizada ou convite.

Arquivo para comecar:

```txt
src/modules/auth/authService.ts
```

Objetivo:

```txt
Somente emails autorizados pela escola podem criar conta.
```

Ideia:

Criar uma tabela de convites. Antes de cadastrar o usuario, o sistema consulta
se aquele email esta autorizado.

Modelo sugerido no Prisma:

```prisma
model Invite {
  id       Int      @id @default(autoincrement())
  email    String   @unique
  perfil   Perfil
  usadoEm  DateTime?
  criadoEm DateTime @default(now())

  @@map("invites")
}
```

Passo a passo:

```txt
1. Abra prisma/schema.prisma.
2. Adicione o model Invite.
3. Rode npm run prisma:migrate -- --name add_invites.
4. Crie src/modules/invites/inviteRepository.ts.
5. Nesse repository, crie findByEmail(email).
6. Crie markAsUsed(email).
7. Volte para authService.ts.
8. Antes de criptografar a senha, consulte se existe convite.
9. Se nao existir convite, lance HttpError(403, "Email nao autorizado.").
10. Se convite.usadoEm ja tiver valor, lance HttpError(403, "Convite ja utilizado.").
11. Depois de criar o usuario, marque o convite como usado.
12. Rode npm test.
13. Rode npm run build.
```

Padrao para copiar:

```txt
src/modules/users/userRepository.ts
```

Esse arquivo mostra como criar repository usando Prisma.

Teste manual:

```txt
1. Tente cadastrar email que nao esta na tabela invites.
2. Deve retornar 403.
3. Insira manualmente um convite no Supabase.
4. Tente cadastrar o mesmo email.
5. Deve cadastrar.
6. Tente cadastrar o mesmo email de novo.
7. Deve bloquear.
```

## Desafio 3

Adicionar categoria nas postagens.

Arquivos principais:

```txt
src/modules/posts/postSchemas.ts
prisma/schema.prisma
src/modules/posts/postRepository.ts
src/modules/posts/postService.ts
```

Objetivo:

```txt
Toda postagem deve ter categoria.
```

Categorias sugeridas:

```txt
robotica
programacao
arte
ciencias
matematica
```

Passo a passo:

```txt
1. Abra src/modules/posts/postSchemas.ts.
2. No createPostSchema, adicione categoria com z.enum().
3. Abra prisma/schema.prisma.
4. Crie enum Categoria.
5. Adicione categoria no model Post.
6. Rode npm run prisma:migrate -- --name add_post_category.
7. Abra src/modules/posts/postRepository.ts.
8. Atualize CreatePostData para receber categoria.
9. Atualize prisma.post.create para salvar categoria.
10. Atualize toPostRecord para devolver categoria.
11. Abra src/modules/posts/postService.ts.
12. Ao criar postagem, envie input.categoria para o repository.
13. Em toPublicPost, inclua categoria na resposta.
14. Rode npm test.
15. Rode npm run build.
```

Exemplo de body:

```json
{
  "titulo": "Projeto de Robotica",
  "conteudo": "Projeto criado pelos alunos usando sensores e motores.",
  "categoria": "robotica"
}
```

Teste manual:

```txt
1. Criar postagem com categoria robotica.
2. Deve funcionar.
3. Criar postagem com categoria futebol.
4. Deve retornar erro 400.
```

## Desafio 4

Criar regra anti-spam.

Arquivo para comecar:

```txt
src/modules/posts/postService.ts
```

Objetivo:

```txt
Um usuario pode criar no maximo 3 postagens por dia.
```

Passo a passo:

```txt
1. Abra src/modules/posts/postRepository.ts.
2. Na interface PostRepository, adicione countCreatedToday(autorId: number).
3. Na classe PrismaPostRepository, implemente o metodo.
4. Use prisma.post.count().
5. No where, filtre autorId e criadoEm entre inicio e fim do dia.
6. Abra src/modules/posts/postService.ts.
7. Antes de criar a postagem, chame countCreatedToday(usuario.id).
8. Se o total for 3 ou mais, lance HttpError(429, "Limite diario atingido.").
9. Atualize o teste fake em postService.test.ts.
10. Rode npm test.
11. Rode npm run build.
```

Pista para datas:

```ts
const inicioDoDia = new Date();
inicioDoDia.setHours(0, 0, 0, 0);

const fimDoDia = new Date();
fimDoDia.setHours(23, 59, 59, 999);
```

Teste manual:

```txt
1. Fazer login como aluno.
2. Criar 3 postagens.
3. Tentar criar a quarta.
4. Deve retornar status 429.
```

## Desafio 5

Editar postagem reprovada.

Arquivo para comecar:

```txt
src/modules/posts/postRoutes.ts
```

Objetivo:

```txt
Autor pode corrigir uma postagem reprovada e reenviar para analise.
```

Rota:

```txt
PATCH /posts/:id
```

Passo a passo:

```txt
1. Abra src/modules/posts/postSchemas.ts.
2. Crie updateRejectedPostSchema com titulo e conteudo.
3. Abra src/modules/posts/postRepository.ts.
4. Adicione updateRejected(id, data) na interface.
5. Implemente updateRejected na classe PrismaPostRepository.
6. Esse update deve alterar titulo, conteudo, status para PENDENTE e feedback para null.
7. Abra src/modules/posts/postService.ts.
8. Crie metodo updateRejectedPost(id, input, usuario).
9. Busque a postagem pelo id.
10. Se nao existir, lance 404.
11. Se autorId for diferente de usuario.id, lance 403.
12. Se status nao for reprovado, lance 400.
13. Chame repository.updateRejected().
14. Abra postController.ts.
15. Crie controller editarPostagemReprovada.
16. Abra postRoutes.ts.
17. Crie a rota PATCH /:id antes das rotas PUT /:id/aprovar.
18. Rode npm test.
19. Rode npm run build.
```

Padrao para copiar:

```txt
PUT /:id/reprovar
```

Teste manual:

```txt
1. Criar postagem como aluno.
2. Reprovar como coordenador.
3. Fazer PATCH /posts/:id com token do autor.
4. Confirmar que status voltou para pendente.
5. Tentar editar com outro aluno.
6. Deve retornar 403.
```

## Desafio 6

Listar todas as postagens para coordenador.

Arquivo para comecar:

```txt
src/modules/posts/postRoutes.ts
```

Objetivo:

```txt
Coordenador consegue consultar todas as postagens, com filtros.
```

Rota:

```txt
GET /posts
```

Filtros:

```txt
status=pendente|aprovado|reprovado
perfilAutor=aluno|professor
```

Passo a passo:

```txt
1. Abra src/modules/posts/postSchemas.ts.
2. Crie listPostsQuerySchema.
3. Abra src/modules/posts/postRepository.ts.
4. Crie findAll(filters).
5. No Prisma, monte where condicional.
6. Abra src/modules/posts/postService.ts.
7. Crie listAllForCoordinator(filters).
8. Abra postController.ts.
9. Crie controller listarTodasPostagens.
10. Abra postRoutes.ts.
11. Crie GET / antes de /publicos e antes de /:id.
12. Use autenticarToken e permitirPerfis("coordenador").
13. Use validateRequest({ query: listPostsQuerySchema }).
14. Rode npm test.
15. Rode npm run build.
```

Teste manual:

```txt
GET /posts
GET /posts?status=pendente
GET /posts?status=aprovado
GET /posts?perfilAutor=aluno
```

Resultado esperado:

```txt
Coordenador recebe lista.
Aluno recebe erro 403.
```

## Projetos 1

Criar projeto escolar.

Arquivo para comecar:

```txt
src/modules/projects/projectRoutes.ts
```

Objetivo:

```txt
Aluno ou professor cria projeto com titulo, descricao e categoria.
```

Arquivos que precisam nascer:

```txt
src/modules/projects/projectSchemas.ts
src/modules/projects/projectRepository.ts
src/modules/projects/projectService.ts
src/modules/projects/projectController.ts
```

Model sugerido no Prisma:

```prisma
enum ProjectStatus {
  PENDENTE
  APROVADO
  REPROVADO
}

enum ProjectCategory {
  ROBOTICA
  PROGRAMACAO
  ARTE
  CIENCIAS
  MATEMATICA
}

model Project {
  id          Int             @id @default(autoincrement())
  titulo      String
  descricao   String
  categoria   ProjectCategory
  autorId     Int             @map("autor_id")
  autor       User            @relation(fields: [autorId], references: [id])
  status      ProjectStatus   @default(PENDENTE)
  feedback    String?
  criadoEm    DateTime        @default(now()) @map("criado_em")
  atualizadoEm DateTime       @updatedAt @map("atualizado_em")

  @@map("projects")
}
```

Passo a passo:

```txt
1. Copie a ideia de postSchemas.ts e crie projectSchemas.ts.
2. Crie createProjectSchema com titulo, descricao e categoria.
3. Copie a estrutura de postRepository.ts para projectRepository.ts.
4. Troque Post por Project.
5. Crie metodo create(data).
6. Copie a estrutura de postService.ts para projectService.ts.
7. Crie metodo createProject(input, usuario).
8. Valide que usuario.perfil e aluno ou professor.
9. Salve projeto com status pendente.
10. Copie a estrutura de postController.ts para projectController.ts.
11. Crie createProject(req, res).
12. Volte em projectRoutes.ts.
13. Importe validateRequest, asyncHandler e createProject.
14. Troque atividadePendente pelo controller real.
15. Rode migration.
16. Teste no Postman.
```

Body esperado:

```json
{
  "titulo": "Horta Automatizada",
  "descricao": "Projeto escolar para irrigar uma horta usando sensores.",
  "categoria": "robotica"
}
```

## Projetos 2

Listar meus projetos.

Objetivo:

```txt
Autor visualiza somente os projetos que ele criou.
```

Passo a passo:

```txt
1. Em projectRepository.ts, crie findByAuthor(autorId).
2. Use prisma.project.findMany({ where: { autorId } }).
3. Ordene por criadoEm desc.
4. Em projectService.ts, crie listMyProjects(usuario).
5. Em projectController.ts, crie listMyProjects(req, res).
6. Em projectRoutes.ts, substitua o placeholder de GET /meus.
7. Teste com token de aluno.
```

Teste manual:

```txt
GET /projects/meus
Authorization: Bearer TOKEN_DO_ALUNO
```

Resultado esperado:

```txt
Retorna apenas projetos daquele aluno/professor.
```

## Projetos 3

Listar projetos publicos.

Objetivo:

```txt
Mostrar apenas projetos aprovados.
```

Passo a passo:

```txt
1. Em projectRepository.ts, crie findPublic().
2. Use where status APROVADO.
3. Inclua dados do autor.
4. Em projectService.ts, crie listPublicProjects().
5. Em projectController.ts, crie listPublicProjects(req, res).
6. Em projectRoutes.ts, substitua GET /publicos.
7. Teste sem token.
```

Resultado esperado:

```txt
Projetos pendentes e reprovados nao aparecem.
```

## Projetos 4

Listar projetos pendentes.

Objetivo:

```txt
Coordenador ve projetos aguardando aprovacao.
```

Passo a passo:

```txt
1. Em projectRepository.ts, crie findPending().
2. Use where status PENDENTE.
3. Inclua nome e email do autor.
4. Em projectService.ts, crie listPendingProjects().
5. Em projectController.ts, crie listPendingProjects(req, res).
6. Em projectRoutes.ts, substitua GET /pendentes.
7. Teste com coordenador.
8. Teste com aluno.
```

Resultado esperado:

```txt
Coordenador recebe lista.
Aluno recebe 403.
```

## Projetos 5

Aprovar projeto.

Objetivo:

```txt
Coordenador muda status para aprovado.
```

Passo a passo:

```txt
1. Em projectSchemas.ts, crie projectIdParamsSchema.
2. Em projectRepository.ts, crie findById(id).
3. Em projectRepository.ts, crie approve(id).
4. Em projectService.ts, crie approveProject(id).
5. Se projeto nao existir, lance HttpError(404).
6. Em projectController.ts, crie approveProject(req, res).
7. Em projectRoutes.ts, substitua PUT /:id/aprovar.
8. Use validateRequest({ params: projectIdParamsSchema }).
9. Teste no Postman.
```

Resultado esperado:

```txt
Projeto aprovado passa a aparecer em /projects/publicos.
```

## Projetos 6

Reprovar projeto com feedback.

Objetivo:

```txt
Coordenador reprova projeto e salva feedback.
```

Passo a passo:

```txt
1. Em projectSchemas.ts, crie rejectProjectSchema.
2. O feedback deve ter minimo de 10 caracteres.
3. Em projectRepository.ts, crie reject(id, feedback).
4. Em projectService.ts, crie rejectProject(id, feedback).
5. Se projeto nao existir, lance 404.
6. Em projectController.ts, crie rejectProject(req, res).
7. Em projectRoutes.ts, substitua PUT /:id/reprovar.
8. Teste feedback curto.
9. Teste feedback valido.
```

Resultado esperado:

```txt
Autor ve feedback em GET /projects/meus.
```

## Midias 1

Gerar URL assinada de upload.

Objetivo:

```txt
Permitir upload de imagem/video direto para Supabase Storage.
```

Instalacao necessaria:

```bash
npm install @supabase/supabase-js
```

Novas variaveis no .env:

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
SUPABASE_STORAGE_BUCKET=project-media-private
```

Passo a passo:

```txt
1. Criar src/config/supabase.ts.
2. Configurar createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).
3. Criar projectMediaSchemas.ts.
4. Criar createUploadUrlSchema com nomeArquivo, mimeType e tamanhoBytes.
5. Validar tamanho maximo, por exemplo 50MB.
6. Validar mimeType comecando com image/ ou video/.
7. Buscar projeto por id.
8. Conferir se usuario e autor do projeto.
9. Montar path seguro: projects/{id}/{Date.now()}-{nomeArquivo}.
10. Usar Supabase Storage para gerar upload assinado.
11. Retornar bucket, path e uploadUrl.
```

Resultado esperado:

```txt
Frontend recebe uma URL temporaria para enviar o arquivo.
```

## Midias 2

Confirmar upload.

Objetivo:

```txt
Salvar no PostgreSQL os metadados do arquivo enviado ao Storage.
```

Model sugerido:

```prisma
enum MediaType {
  IMAGEM
  VIDEO
}

model ProjectMedia {
  id           Int       @id @default(autoincrement())
  projectId    Int       @map("project_id")
  project      Project   @relation(fields: [projectId], references: [id])
  bucket       String
  path         String
  tipo         MediaType
  mimeType     String    @map("mime_type")
  tamanhoBytes Int       @map("tamanho_bytes")
  nomeOriginal String    @map("nome_original")
  criadoEm     DateTime  @default(now()) @map("criado_em")

  @@map("project_media")
}
```

Passo a passo:

```txt
1. Adicionar ProjectMedia no schema.prisma.
2. Adicionar relacao midias ProjectMedia[] no model Project.
3. Rodar migration.
4. Criar projectMediaRepository.ts.
5. Criar metodo create(data).
6. Criar metodo confirmUpload no service.
7. Validar se o projeto pertence ao usuario.
8. Salvar bucket, path, tipo, mimeType, tamanhoBytes e nomeOriginal.
9. Substituir placeholder de POST /projects/:id/media/confirm.
```

Resultado esperado:

```txt
Arquivo fica no Storage.
Metadados ficam no PostgreSQL.
```

## Midias 3

Gerar URL de visualizacao.

Objetivo:

```txt
Gerar URL temporaria para ver arquivo privado.
```

Passo a passo:

```txt
1. Buscar projeto pelo id.
2. Buscar midia pelo mediaId.
3. Confirmar que a midia pertence ao projeto.
4. Se projeto aprovado, permitir.
5. Se projeto pendente/reprovado, exigir token.
6. Se usuario for autor ou coordenador, permitir.
7. Caso contrario, retornar 403.
8. Chamar Supabase Storage para criar signed URL.
9. Retornar url e expiresIn.
```

Teste manual:

```txt
1. Projeto aprovado: deve gerar URL.
2. Projeto pendente sem token: deve bloquear.
3. Projeto pendente com autor: deve gerar URL.
4. Projeto pendente com outro aluno: deve bloquear.
```

## Midias 4

Remover midia.

Objetivo:

```txt
Remover arquivo do Storage e metadado do banco.
```

Passo a passo:

```txt
1. Buscar projeto e midia.
2. Confirmar que midia pertence ao projeto.
3. Permitir se usuario for autor ou coordenador.
4. Chamar Supabase Storage para remover path.
5. Chamar Prisma para deletar ProjectMedia.
6. Retornar mensagem de sucesso.
```

Resultado esperado:

```txt
O arquivo nao aparece mais no Storage.
O registro nao aparece mais no banco.
```

## Checklist final de cada grupo

Antes de apresentar:

```txt
[ ] A rota foi implementada de verdade, sem atividadePendente.
[ ] O schema Zod valida dados invalidos.
[ ] O service tem a regra de negocio.
[ ] O repository acessa o Prisma.
[ ] O controller retorna JSON claro.
[ ] Perfil errado recebe 403.
[ ] Falta de token recebe 401.
[ ] Id inexistente recebe 404, quando houver id.
[ ] npm test passa.
[ ] npm run build passa.
[ ] O grupo consegue explicar qual arquivo faz cada parte.
```
