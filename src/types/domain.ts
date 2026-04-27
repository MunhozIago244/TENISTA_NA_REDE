export const perfis = ["aluno", "professor", "coordenador"] as const;
export const postStatuses = ["pendente", "aprovado", "reprovado"] as const;

export type Perfil = (typeof perfis)[number];
export type PostStatus = (typeof postStatuses)[number];

export type UsuarioAutenticado = {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
};
