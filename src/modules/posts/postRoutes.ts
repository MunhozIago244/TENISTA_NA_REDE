import { Router } from "express";

import {
  autenticarToken,
  permitirPerfis,
} from "../../middlewares/authMiddleware.js";
import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { validateRequest } from "../../middlewares/validateRequest.js";
import {
  aprovarPostagem,
  criarPostagem,
  listarMinhasPostagens,
  listarPostagensPendentes,
  listarPostagensPublicas,
  reprovarPostagem,
} from "./postController.js";
import {
  createPostSchema,
  postIdParamsSchema,
  rejectPostSchema,
} from "./postSchemas.js";

const router = Router();

router.get("/publicos", asyncHandler(listarPostagensPublicas));

router.post(
  "/",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  validateRequest({ body: createPostSchema }),
  asyncHandler(criarPostagem)
);

router.get(
  "/meus",
  autenticarToken,
  permitirPerfis("aluno", "professor"),
  asyncHandler(listarMinhasPostagens)
);

router.get(
  "/pendentes",
  autenticarToken,
  permitirPerfis("coordenador"),
  asyncHandler(listarPostagensPendentes)
);

router.put(
  "/:id/aprovar",
  autenticarToken,
  permitirPerfis("coordenador"),
  validateRequest({ params: postIdParamsSchema }),
  asyncHandler(aprovarPostagem)
);

router.put(
  "/:id/reprovar",
  autenticarToken,
  permitirPerfis("coordenador"),
  validateRequest({ params: postIdParamsSchema, body: rejectPostSchema }),
  asyncHandler(reprovarPostagem)
);

// TODO ALUNOS - DESAFIO 5: editar postagem reprovada.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#desafio-5
// Objetivo:
// Quando uma postagem for reprovada, o autor deve conseguir corrigir o texto
// e reenviar para analise.
//
// Rota esperada:
// PATCH /posts/:id
//
// Regras:
// 1. Precisa estar autenticado.
// 2. Apenas aluno ou professor pode acessar.
// 3. Apenas o autor da postagem pode editar.
// 4. A postagem so pode ser editada se estiver com status "reprovado".
// 5. Depois da edicao, o status deve voltar para "pendente".
// 6. O feedback antigo pode ser removido ou mantido, mas a decisao deve ser
// explicada no README.
//
// Passo a passo:
// 1. Criar um schema Zod para o body do PATCH.
// 2. Criar metodo updateRejectedPost no PostService.
// 3. Criar metodo updateRejected no PostRepository.
// 4. Criar controller para chamar o service.
// 5. Criar a rota aqui usando validateRequest e asyncHandler.
// 6. Testar com token do autor.
// 7. Testar com token de outro aluno.
//
// Criterio de aceite:
// O autor corrige a postagem reprovada e ela volta para "pendente".

// TODO ALUNOS - DESAFIO 6: listar todas as postagens para coordenador.
// Guia detalhado: docs/GUIA_ATIVIDADES_ALUNOS.md#desafio-6
// Objetivo:
// O coordenador precisa enxergar todas as postagens da plataforma, nao apenas
// as pendentes.
//
// Rota esperada:
// GET /posts
//
// Regras:
// 1. Precisa estar autenticado.
// 2. Apenas coordenador pode acessar.
// 3. Deve aceitar filtros opcionais:
//    - status=pendente|aprovado|reprovado
//    - perfilAutor=aluno|professor
// 4. Deve ordenar pelas mais recentes.
//
// Passo a passo:
// 1. Criar schema Zod para req.query.
// 2. Criar metodo listAllForCoordinator no PostService.
// 3. Criar metodo findAll no PostRepository.
// 4. No Prisma, montar o where de forma condicional.
// 5. Criar controller.
// 6. Criar a rota GET /posts antes das rotas com "/:id".
// 7. Testar como coordenador.
// 8. Testar como aluno e confirmar erro 403.
//
// Criterio de aceite:
// Coordenador lista todas as postagens e consegue filtrar por status.

export default router;
