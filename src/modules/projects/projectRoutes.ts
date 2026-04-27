import { Router } from "express";
import type { Request, Response } from "express";

import {
  autenticarToken,
  permitirPerfis,
} from "../../middlewares/authMiddleware.js";

const router = Router();

function atividadePendente(rota: string, proximosPassos: string[]) {
  return (req: Request, res: Response) => {
    return res.status(501).json({
      erro: "Funcionalidade ainda nao implementada.",
      rota,
      atividade: "Rota criada para os alunos implementarem.",
      proximos_passos: proximosPassos,
    });
  };
}

// TODO ALUNOS - PROJETOS 1: criar projeto escolar.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#projetos-1
// Rota: POST /projects
//
// Objetivo:
// Aluno ou professor deve criar um projeto com titulo, descricao, categoria
// e opcionalmente uma lista inicial de midias.
//
// Passo a passo:
// 1. Criar projectSchemas.ts com createProjectSchema usando Zod.
// 2. Criar projectRepository.ts com metodo create().
// 3. Criar projectService.ts com regra de permissao e status inicial.
// 4. Criar projectController.ts com a funcao createProject().
// 5. Trocar o handler placeholder abaixo pelo controller real.
// 6. Atualizar prisma/schema.prisma com model Project.
// 7. Rodar migration no Supabase.
//
// Regras:
// - Apenas aluno e professor criam projeto.
// - Todo projeto nasce com status "pendente".
// - Coordenador nao cria projeto nessa rota.
//
// Criterio de aceite:
// POST /projects com token de aluno/professor cria projeto pendente.
router.post(
  "/",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  atividadePendente("POST /projects", [
    "Criar schema Zod para titulo, descricao e categoria.",
    "Criar model Project no Prisma.",
    "Criar repository, service e controller.",
    "Salvar projeto com status pendente.",
  ])
);

// TODO ALUNOS - PROJETOS 2: listar meus projetos.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#projetos-2
// Rota: GET /projects/meus
//
// Objetivo:
// Aluno ou professor deve visualizar os projetos que ele mesmo criou.
//
// Passo a passo:
// 1. Criar metodo findByAuthor no ProjectRepository.
// 2. Criar metodo listMyProjects no ProjectService.
// 3. Retornar projeto com status, feedback e quantidade de midias.
// 4. Criar controller e substituir o placeholder abaixo.
//
// Criterio de aceite:
// Usuario autenticado ve apenas os proprios projetos.
router.get(
  "/meus",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  atividadePendente("GET /projects/meus", [
    "Buscar projetos pelo id do usuario autenticado.",
    "Incluir status e feedback na resposta.",
    "Garantir que um aluno nao veja projetos de outro autor.",
  ])
);

// TODO ALUNOS - PROJETOS 3: listar projetos publicos.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#projetos-3
// Rota: GET /projects/publicos
//
// Objetivo:
// Exibir somente projetos aprovados. Essa rota representa a pagina publica
// do blog/projetos da escola.
//
// Passo a passo:
// 1. Criar metodo findPublic no ProjectRepository.
// 2. Filtrar apenas status "aprovado".
// 3. Incluir autor e midias publicaveis.
// 4. Adicionar filtros opcionais por categoria.
//
// Criterio de aceite:
// Projeto pendente ou reprovado nunca aparece nessa rota.
router.get(
  "/publicos",
  atividadePendente("GET /projects/publicos", [
    "Buscar somente projetos aprovados.",
    "Retornar autor, categoria e midias confirmadas.",
    "Adicionar filtro opcional por categoria.",
  ])
);

// TODO ALUNOS - PROJETOS 4: listar projetos pendentes.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#projetos-4
// Rota: GET /projects/pendentes
//
// Objetivo:
// Coordenador deve visualizar projetos que aguardam aprovacao.
//
// Passo a passo:
// 1. Criar metodo findPending no ProjectRepository.
// 2. Criar metodo listPendingProjects no ProjectService.
// 3. Retornar autor, email do autor e data de envio.
// 4. Proteger a rota para coordenador.
//
// Criterio de aceite:
// Apenas coordenador acessa e recebe somente projetos pendentes.
router.get(
  "/pendentes",
  autenticarToken,
  permitirPerfis("coordenador"),
  atividadePendente("GET /projects/pendentes", [
    "Buscar somente projetos com status pendente.",
    "Retornar dados do autor para revisao.",
    "Bloquear aluno e professor com erro 403.",
  ])
);

// TODO ALUNOS - PROJETOS 5: aprovar projeto.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#projetos-5
// Rota: PUT /projects/:id/aprovar
//
// Objetivo:
// Coordenador aprova um projeto para aparecer publicamente.
//
// Passo a passo:
// 1. Criar params schema com id numerico positivo.
// 2. Buscar projeto por id.
// 3. Se nao existir, retornar 404.
// 4. Atualizar status para "aprovado".
// 5. Limpar feedback anterior, se existir.
//
// Criterio de aceite:
// Projeto aprovado aparece em GET /projects/publicos.
router.put(
  "/:id/aprovar",
  autenticarToken,
  permitirPerfis("coordenador"),
  atividadePendente("PUT /projects/:id/aprovar", [
    "Validar parametro id com Zod.",
    "Verificar se o projeto existe.",
    "Atualizar status para aprovado.",
    "Confirmar que o projeto aparece na rota publica.",
  ])
);

// TODO ALUNOS - PROJETOS 6: reprovar projeto com feedback.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#projetos-6
// Rota: PUT /projects/:id/reprovar
//
// Objetivo:
// Coordenador reprova projeto e informa ao autor o que precisa ser corrigido.
//
// Passo a passo:
// 1. Criar rejectProjectSchema com feedback obrigatorio.
// 2. Validar feedback com minimo de 10 caracteres.
// 3. Buscar projeto por id.
// 4. Atualizar status para "reprovado" e salvar feedback.
//
// Criterio de aceite:
// Autor enxerga o feedback ao chamar GET /projects/meus.
router.put(
  "/:id/reprovar",
  autenticarToken,
  permitirPerfis("coordenador"),
  atividadePendente("PUT /projects/:id/reprovar", [
    "Validar id e feedback com Zod.",
    "Atualizar status para reprovado.",
    "Salvar feedback do coordenador.",
    "Exibir feedback para o autor em /projects/meus.",
  ])
);

// TODO ALUNOS - MIDIAS 1: gerar URL assinada de upload.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#midias-1
// Rota: POST /projects/:id/media/upload-url
//
// Objetivo:
// Backend deve autorizar upload de imagem/video para Supabase Storage sem
// receber o arquivo pesado no Express.
//
// Passo a passo:
// 1. Instalar e configurar Supabase client no backend.
// 2. Criar bucket privado, por exemplo "project-media-private".
// 3. Validar body com nomeArquivo, mimeType e tamanhoBytes.
// 4. Verificar se usuario e dono do projeto.
// 5. Gerar path seguro: projects/:projectId/:timestamp-nome.
// 6. Usar Supabase Storage para criar signed upload URL.
// 7. Retornar uploadUrl e path para o frontend.
//
// Criterio de aceite:
// Frontend consegue enviar o arquivo direto para Supabase Storage.
router.post(
  "/:id/media/upload-url",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  atividadePendente("POST /projects/:id/media/upload-url", [
    "Validar nomeArquivo, mimeType e tamanhoBytes.",
    "Garantir que o usuario e dono do projeto.",
    "Gerar signed upload URL no Supabase Storage.",
    "Retornar uploadUrl, bucket e path.",
  ])
);

// TODO ALUNOS - MIDIAS 2: confirmar upload.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#midias-2
// Rota: POST /projects/:id/media/confirm
//
// Objetivo:
// Depois que o frontend envia o arquivo ao Storage, o backend salva os
// metadados no banco.
//
// Passo a passo:
// 1. Criar model ProjectMedia no Prisma.
// 2. Validar bucket, path, mimeType, tamanhoBytes e tipo.
// 3. Conferir se o arquivo existe no Supabase Storage.
// 4. Salvar metadados no PostgreSQL.
// 5. Relacionar a midia ao projeto.
//
// Criterio de aceite:
// O banco guarda metadados da midia, nao o arquivo binario.
router.post(
  "/:id/media/confirm",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  atividadePendente("POST /projects/:id/media/confirm", [
    "Criar model ProjectMedia.",
    "Validar metadados recebidos.",
    "Conferir se o arquivo existe no Storage.",
    "Salvar bucket, path, tipo, mimeType e tamanhoBytes.",
  ])
);

// TODO ALUNOS - MIDIAS 3: gerar URL de visualizacao.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#midias-3
// Rota: GET /projects/:id/media/:mediaId/url
//
// Objetivo:
// Gerar URL temporaria para visualizar imagem/video privado.
//
// Regras:
// - Projeto aprovado pode ser visto publicamente.
// - Projeto pendente/reprovado so pode ser visto pelo autor ou coordenador.
//
// Passo a passo:
// 1. Buscar projeto e midia pelo id.
// 2. Validar permissao de visualizacao.
// 3. Usar Supabase Storage para criar signed URL.
// 4. Retornar URL temporaria e tempo de expiracao.
//
// Criterio de aceite:
// Arquivo privado nao fica exposto sem permissao.
router.get(
  "/:id/media/:mediaId/url",
  atividadePendente("GET /projects/:id/media/:mediaId/url", [
    "Buscar projeto e midia.",
    "Validar se projeto e publico ou se usuario tem permissao.",
    "Gerar signed URL temporaria no Supabase Storage.",
    "Retornar URL e expiracao.",
  ])
);

// TODO ALUNOS - MIDIAS 4: remover midia do projeto.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#midias-4
// Rota: DELETE /projects/:id/media/:mediaId
//
// Objetivo:
// Autor deve conseguir remover uma midia antes da aprovacao, e coordenador
// pode remover arquivo inadequado.
//
// Passo a passo:
// 1. Buscar projeto e midia.
// 2. Verificar se usuario e autor ou coordenador.
// 3. Remover arquivo do Supabase Storage.
// 4. Remover registro ProjectMedia do banco.
// 5. Retornar mensagem de sucesso.
//
// Criterio de aceite:
// Arquivo some do Storage e o metadado some do PostgreSQL.
router.delete(
  "/:id/media/:mediaId",
  autenticarToken,
  permitirPerfis("aluno", "professor", "coordenador"),
  atividadePendente("DELETE /projects/:id/media/:mediaId", [
    "Buscar projeto e midia.",
    "Validar autor ou coordenador.",
    "Remover arquivo do Supabase Storage.",
    "Remover metadado do banco.",
  ])
);

export default router;
