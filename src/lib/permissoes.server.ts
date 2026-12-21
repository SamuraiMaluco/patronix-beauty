import { prisma } from "./prisma.server";
import { obterUsuarioAtual } from "./session.server";

/*
 * Verificações de permissão executadas no servidor (nunca confiar apenas na
 * interface). DONO = administrador; FUNCIONARIO = profissional.
 */

export async function exigirUsuario() {
  const usuario = await obterUsuarioAtual();

  if (!usuario) {
    throw new Error("Você precisa estar logado.");
  }

  return usuario;
}

export async function exigirDono() {
  const usuario = await exigirUsuario();

  if (usuario.papel !== "DONO") {
    throw new Error("Acesso negado.");
  }

  return usuario;
}

/** Administrador ou profissional (operações do dia a dia). */
export async function exigirOperacional() {
  const usuario = await exigirUsuario();

  if (usuario.papel !== "DONO" && usuario.papel !== "FUNCIONARIO") {
    throw new Error("Acesso negado.");
  }

  return usuario;
}

/** Perfil profissional vinculado à conta (profissional ou dono que atende). */
export async function obterProfissionalDoUsuario(usuarioId: string) {
  return prisma.profissional.findUnique({
    where: { usuarioId },
    select: { id: true, nome: true, ativo: true },
  });
}
