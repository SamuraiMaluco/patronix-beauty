import { normalizarCpf } from "../cpf.ts";
import { formatarTelefone, normalizarTelefone } from "../telefone.ts";
import { modoDemonstracao } from "./modo.ts";

/**
 * Pessoas fictícias da demonstração.
 *
 * - Nome: sempre da lista abaixo.
 * - E-mail: domínio `.test`, reservado (RFC 2606) e incapaz de receber e-mail.
 * - Telefone: prefixo 90000, usado aqui apenas como marcador fictício.
 * - CPF: começa com 000; os dígitos verificadores só atendem ao cálculo.
 */
export const DOMINIO_FICTICIO = "studio-one.test";

export const PRIMEIROS_NOMES = [
  "Alice", "Beatriz", "Camila", "Daniela", "Eduarda", "Fernanda", "Gabriela", "Helena",
  "Isabela", "Júlia", "Larissa", "Marina", "Natália", "Olívia", "Patrícia", "Renata",
  "Sofia", "Tatiana", "Valentina", "Yasmin", "André", "Bruno", "Caio", "Diego", "Rafael",
] as const;

export const SOBRENOMES = [
  "Almeida", "Barros", "Campos", "Duarte", "Esteves", "Freitas", "Guimarães", "Lacerda",
  "Moreira", "Nogueira", "Pacheco", "Queiroz", "Ramos", "Salles", "Teixeira", "Vasconcelos",
] as const;

export type PessoaFicticia = { nome: string; email: string; telefone: string; cpf: string };

function digitoCpf(digitos: string): number {
  let soma = 0;

  for (let i = 0; i < digitos.length; i++) {
    soma += Number(digitos[i]) * (digitos.length + 1 - i);
  }

  const resto = (soma * 10) % 11;

  return resto === 10 ? 0 : resto;
}

/** CPF fictício (000 + sequência de 6 dígitos + verificadores). */
export function cpfFicticio(sequencia: number): string {
  const base = `000${String(sequencia).padStart(6, "0").slice(-6)}`;
  const primeiro = digitoCpf(base);

  return `${base}${primeiro}${digitoCpf(`${base}${primeiro}`)}`;
}

function semAcentos(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function emailFicticio(nome: string, sufixo: string | number = ""): string {
  return `${semAcentos(nome).replace(/[^a-z]+/g, ".")}${sufixo}@${DOMINIO_FICTICIO}`;
}

/** Pessoa sorteada para preencher os formulários da demonstração. */
export function gerarPessoaFicticia(aleatorio: () => number = Math.random): PessoaFicticia {
  const sortear = <T>(lista: readonly T[]) => lista[Math.floor(aleatorio() * lista.length)];
  const nome = `${sortear(PRIMEIROS_NOMES)} ${sortear(SOBRENOMES)}`;
  // Sequências até 99.999 são reservadas aos dados iniciais (seed).
  const sequencia = 100_000 + Math.floor(aleatorio() * 900_000);

  return {
    nome,
    email: emailFicticio(nome, sequencia),
    telefone: formatarTelefone(`1190000${String(sequencia).slice(-4)}`),
    cpf: cpfFicticio(sequencia),
  };
}

function nomeFicticio(nome: string): boolean {
  const partes = nome.trim().split(/\s+/);

  return (
    partes.length === 2 &&
    (PRIMEIROS_NOMES as readonly string[]).includes(partes[0]) &&
    (SOBRENOMES as readonly string[]).includes(partes[1])
  );
}

export type DadosInformados = {
  nome?: string | null;
  email?: string | null;
  telefone?: string | null;
  cpf?: string | null;
};

/** Mensagem de recusa quando algum dado foge do padrão fictício; senão null. */
export function erroDadosFicticios(dados: DadosInformados): string | null {
  const ficticios =
    (!dados.nome || nomeFicticio(dados.nome)) &&
    (!dados.email || /@[a-z0-9.-]+\.test$/i.test(dados.email.trim())) &&
    (!dados.telefone || /^\d{2}90000\d{4}$/.test(normalizarTelefone(dados.telefone))) &&
    (!dados.cpf || /^000\d{8}$/.test(normalizarCpf(dados.cpf)));

  return ficticios
    ? null
    : "Este é um ambiente de demonstração: use somente os dados fictícios preenchidos automaticamente.";
}

/** Usada no servidor: fora do modo demonstração nunca recusa nada. */
export function recusarDadosReaisNaDemonstracao(dados: DadosInformados): string | null {
  return modoDemonstracao() ? erroDadosFicticios(dados) : null;
}
