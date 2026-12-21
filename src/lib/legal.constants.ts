export const TERMOS_USO_VERSAO = "1.0-2026-10-28";
export const POLITICA_PRIVACIDADE_VERSAO = "1.1-2026-12-04";
export const POLITICA_COOKIES_VERSAO = "1.0-2026-10-28";

import { ESTABELECIMENTO } from "./estabelecimento";

/**
 * Canal de contato para privacidade e dados pessoais. Vem da identidade
 * central; null enquanto o estabelecimento não informar um e-mail.
 */
export const PRIVACIDADE_CONTATO_PADRAO: string | null = ESTABELECIMENTO.contato.email;
