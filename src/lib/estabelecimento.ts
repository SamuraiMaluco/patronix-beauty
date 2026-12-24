/**
 * Identidade comercial do estabelecimento — fonte única.
 *
 * Este módulo é compartilhado entre cliente e servidor e NÃO pode conter
 * segredos. Credenciais e URLs privadas continuam em variáveis de ambiente
 * (.server.ts / process.env).
 *
 * Campos `null` significam "não configurado": a interface deve ocultar o
 * elemento correspondente (link de WhatsApp, Instagram, endereço etc.) e os
 * serviços não devem usar nenhum valor padrão no lugar.
 *
 * Objetivo futuro: carregar estes dados por estabelecimento (multi-salão).
 * Enquanto isso, altere somente este arquivo para personalizar a marca.
 */

import { IDENTIDADE_DEMONSTRACAO } from "./demo/identidade";
import { modoDemonstracao } from "./demo/modo";

export type SegmentoEstabelecimento = "SALAO_DE_BELEZA";

/**
 * Imagem configurável da marca. `ilustrativa: true` exibe a legenda
 * "Imagem ilustrativa" — obrigatório para fotos de banco de imagens, que não
 * podem ser apresentadas como o espaço, a equipe ou clientes do salão.
 */
export interface ImagemMarca {
  /** Caminho em /public (ex.: "/media/marca/abertura.jpg") ou URL https. */
  src: string;
  /** Texto alternativo descritivo (acessibilidade). */
  alt: string;
  ilustrativa: boolean;
  /** Crédito/licença, quando exigido pela fonte. */
  credito?: string;
}

export interface IdentidadeEstabelecimento {
  /** Nome comercial exibido em títulos, e-mails e telas. */
  nome: string;
  segmento: SegmentoEstabelecimento;
  /** Rótulo do segmento para textos ("salão de beleza"). */
  segmentoRotulo: string;
  /** Frase curta para SEO e rodapé. */
  descricaoCurta: string;
  contato: {
    email: string | null;
    /** Telefone para exibição, ex.: "+55 11 90000-0000". */
    telefone: string | null;
    /** Número do WhatsApp só com dígitos e DDI, ex.: "5511900000000". */
    whatsapp: string | null;
  };
  redesSociais: {
    /** Usuário do Instagram sem "@". */
    instagram: string | null;
  };
  endereco: {
    logradouro: string;
    cidade: string;
    uf: string;
    cep: string | null;
  } | null;
  empresa: {
    razaoSocial: string | null;
    cnpj: string | null;
  };
  /** Site público (https://...). A URL técnica da aplicação fica em APP_URL. */
  site: string | null;
  /** Logotipo (SVG/PNG em /public). Null = monograma com as iniciais. */
  logotipo: { src: string; alt: string } | null;
  /**
   * Imagens da página inicial. Null = composição gráfica neutra da marca
   * (nenhuma foto é exibida até o salão fornecer imagens licenciadas).
   */
  imagens: {
    abertura: ImagemMarca | null;
    destaque: ImagemMarca | null;
  };
}

export const ESTABELECIMENTO: IdentidadeEstabelecimento = {
  nome: "Patronix Beauty",
  segmento: "SALAO_DE_BELEZA",
  segmentoRotulo: "salão de beleza",
  descricaoCurta: "Agendamento online e gestão para salão de beleza.",
  contato: {
    email: null,
    telefone: null,
    whatsapp: null,
  },
  redesSociais: {
    instagram: null,
  },
  endereco: null,
  empresa: {
    razaoSocial: null,
    cnpj: null,
  },
  site: null,
  logotipo: null,
  imagens: {
    abertura: null,
    destaque: null,
  },
  // Aplicada somente com VITE_DEMO_MODE=true (ver src/lib/demo/modo.ts).
  ...(modoDemonstracao() ? IDENTIDADE_DEMONSTRACAO : {}),
};

/**
 * Identificadores técnicos da plataforma (cookies, chaves de armazenamento,
 * prefixos de pedidos). Não mudam quando a marca do salão muda — alterá-los
 * encerra sessões e descarta preferências salvas no navegador.
 */
export const PLATAFORMA = {
  id: "patronix-beauty",
} as const;

/** Título de página no formato "Seção · Nome". */
export function tituloPagina(secao?: string): string {
  return secao ? `${secao} · ${ESTABELECIMENTO.nome}` : ESTABELECIMENTO.nome;
}

/** Link do WhatsApp do estabelecimento, ou null se não configurado. */
export function linkWhatsApp(mensagem?: string): string | null {
  const numero = ESTABELECIMENTO.contato.whatsapp?.replace(/\D/g, "");

  if (!numero) {
    return null;
  }

  const texto = mensagem ? `?text=${encodeURIComponent(mensagem)}` : "";

  return `https://wa.me/${numero}${texto}`;
}

/** Link e rótulo do Instagram, ou null se não configurado. */
export function perfilInstagram(): { link: string; rotulo: string } | null {
  const usuario = ESTABELECIMENTO.redesSociais.instagram?.replace(/^@/, "").trim();

  if (!usuario) {
    return null;
  }

  return {
    link: `https://instagram.com/${encodeURIComponent(usuario)}`,
    rotulo: `@${usuario}`,
  };
}

/** Iniciais do nome comercial (ex.: "Patronix Beauty" → "PB"). */
export function iniciaisMarca(nome: string = ESTABELECIMENTO.nome): string {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}
