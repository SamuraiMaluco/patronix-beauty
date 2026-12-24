/**
 * Design tokens da marca — fonte única de cores, tipografia e forma.
 *
 * Compartilhado entre cliente e servidor (sem segredos). O layout raiz
 * converte estes valores em variáveis CSS (--marca-*) e o styles.css monta
 * os tokens semânticos do sistema (background, primary, border...) a partir
 * delas. Para personalizar um salão, altere somente este arquivo (e o
 * logotipo/identidade em estabelecimento.ts): nenhuma tela precisa mudar.
 *
 * Contraste (WCAG, texto normal): cacau sobre marfim 13,8:1; bordô sobre
 * marfim 8,0:1; texto suave sobre marfim 5,8:1; borda de campo 3,2:1. O rosé NÃO é usado como cor
 * de texto sobre fundos claros (contraste 2,4:1) — só em detalhes, fios,
 * fundos suaves e foco.
 */

import { CORES_DEMONSTRACAO } from "./demo/identidade";
import { modoDemonstracao } from "./demo/modo";

export interface TemaMarca {
  cores: {
    /** Fundo principal (marfim). */
    fundo: string;
    /** Cartões, painéis e campos (branco quente). */
    superficie: string;
    /** Áreas alternadas, hover e sidebar (bege claro). */
    superficieAlternativa: string;
    /** Bege neutro: bordas e divisores. */
    bege: string;
    /** Bordas de campos de formulário (contraste ≥ 3:1 exigido para componentes). */
    begeFirme: string;
    /** Rosé sofisticado: detalhes, fios, foco e fundos suaves. */
    rose: string;
    /** Bordô: ação principal, links e destaques de texto. */
    bordo: string;
    /** Bordô escurecido para hover. */
    bordoEscuro: string;
    /** Cacau escuro: texto principal e superfícies escuras. */
    cacau: string;
    /** Texto secundário (cacau suavizado, contraste ≥ 4,5:1 no marfim). */
    textoSuave: string;
    /** Estados. */
    sucesso: string;
    alerta: string;
    erro: string;
    info: string;
  };
  fontes: {
    /** Família serifada dos títulos. */
    titulo: string;
    /** Família sans-serif das interfaces. */
    texto: string;
    /** Folha do Google Fonts com as duas famílias (null = fontes do sistema). */
    urlGoogleFonts: string | null;
  };
  /** Raio base dos componentes. */
  raio: string;
}

export const TEMA: TemaMarca = {
  cores: {
    fundo: "#FAF7F2",
    superficie: "#FFFDFA",
    superficieAlternativa: "#F3ECE4",
    bege: "#E8DED4",
    begeFirme: "#988779",
    rose: "#C695A0",
    bordo: "#713C4A",
    bordoEscuro: "#5A2E3A",
    cacau: "#302624",
    textoSuave: "#6B5E59",
    sucesso: "#2F6A4F",
    alerta: "#94600F",
    erro: "#B3261E",
    info: "#3A5A7C",
    ...(modoDemonstracao() ? CORES_DEMONSTRACAO : {}),
  },
  fontes: {
    titulo: '"Cormorant Garamond", "Cormorant", Georgia, "Times New Roman", serif',
    texto: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    urlGoogleFonts:
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700&display=swap",
  },
  raio: "0.5rem",
};

/** Converte "#RRGGBB" em "r, g, b" para uso com rgba(). */
function rgb(hex: string): string {
  const valor = hex.replace("#", "");
  const n = parseInt(valor.length === 3 ? valor.replace(/./g, "$&$&") : valor, 16);

  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/** Bloco :root com as variáveis --marca-* (injetado no <head>). */
export function cssVariaveisTema(tema: TemaMarca = TEMA): string {
  const c = tema.cores;

  return `:root{--marca-fundo:${c.fundo};--marca-superficie:${c.superficie};--marca-superficie-alt:${c.superficieAlternativa};--marca-bege:${c.bege};--marca-bege-firme:${c.begeFirme};--marca-rose:${c.rose};--marca-rose-rgb:${rgb(c.rose)};--marca-bordo:${c.bordo};--marca-bordo-rgb:${rgb(c.bordo)};--marca-bordo-escuro:${c.bordoEscuro};--marca-cacau:${c.cacau};--marca-cacau-rgb:${rgb(c.cacau)};--marca-texto-suave:${c.textoSuave};--marca-sucesso:${c.sucesso};--marca-alerta:${c.alerta};--marca-erro:${c.erro};--marca-info:${c.info};--marca-fonte-titulo:${tema.fontes.titulo};--marca-fonte-texto:${tema.fontes.texto};--radius:${tema.raio};}`;
}

/**
 * Cores de séries de gráficos, derivadas da marca e legíveis sobre o fundo
 * claro (contraste de objeto gráfico ≥ 3:1). O rosé puro é claro demais para
 * barras; usa-se uma variação escurecida.
 */
export const CORES_GRAFICO = {
  principal: TEMA.cores.bordo,
  secundaria: modoDemonstracao() ? "#A67C4E" : "#A06A78",
  terciaria: TEMA.cores.info,
  neutra: "#8C7F79",
} as const;
