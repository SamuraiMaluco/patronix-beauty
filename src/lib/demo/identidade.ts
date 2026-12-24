import type { IdentidadeEstabelecimento } from "../estabelecimento";
import type { TemaMarca } from "../tema";

/** Marca fictícia. Nenhum contato, endereço ou CNPJ: não há empresa real. */
export const IDENTIDADE_DEMONSTRACAO: Partial<IdentidadeEstabelecimento> = {
  nome: "Studio One — Demonstração",
  descricaoCurta: "Ambiente de demonstração da Patronix One, com dados fictícios.",
};

/** Paleta Patronix One aplicada aos mesmos tokens do sistema. */
export const CORES_DEMONSTRACAO: Partial<TemaMarca["cores"]> = {
  fundo: "#F8F5EF",
  superficie: "#FFFDFA",
  superficieAlternativa: "#F0EAE0",
  bege: "#E2D9CB",
  begeFirme: "#8E7D69",
  rose: "#C7A47D",
  bordo: "#6A12CC",
  bordoEscuro: "#520D9E",
  cacau: "#211F23",
  textoSuave: "#625A54",
};
