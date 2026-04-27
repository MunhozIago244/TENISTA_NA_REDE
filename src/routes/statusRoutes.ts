import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  return res.json({
    mensagem: "API da Plataforma Blog Escolar funcionando!",
    status: "online",
    projeto: "Blog Escolar SEDUC",
  });
});

router.get("/status", (req, res) => {
  return res.json({
    status: "online",
    data: new Date().toISOString(),
  });
});

router.get("/sobre", (req, res) => {
  return res.json({
    nome: "Plataforma Blog Escolar",
    descricao:
      "Sistema para alunos e professores publicarem trabalhos escolares com aprovacao da coordenacao.",
    perfis: ["aluno", "professor", "coordenador"],
  });
});

router.get("/equipe", (req, res) => {
  return res.json({
    equipe: "Nome da equipe",
    integrantes: ["Aluno 1", "Aluno 2", "Aluno 3"],
    responsabilidade: "Backend da plataforma",
  });
});

export default router;
