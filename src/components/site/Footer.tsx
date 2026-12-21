import { Instagram } from "lucide-react";

import { ESTABELECIMENTO, perfilInstagram } from "@/lib/estabelecimento";
import { BrandMark } from "./BrandMark";
import { resumoDiasAbertos } from "./landing/horarios";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { WHATSAPP_DISPLAY, WHATSAPP_LINK } from "./WhatsAppButton";

/** Instagram do estabelecimento; null quando não configurado. */
export const INSTAGRAM = perfilInstagram();

const navegacao = [
  { href: "/#servicos", label: "Serviços" },
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#assinatura", label: "Assinatura" },
  { href: "/#contato", label: "Contato" },
];

const acesso = [
  { href: "/agendar", label: "Agendar horário" },
  { href: "/login", label: "Entrar" },
  { href: "/cadastro", label: "Criar cadastro" },
];

const legais = [
  { href: "/termos", label: "Termos de uso" },
  { href: "/privacidade", label: "Privacidade" },
  { href: "/cookies", label: "Cookies" },
];

// Rodapé em cacau: texto marfim (contraste 13:1) e detalhes em rosé.
const tituloColuna =
  "text-[11px] font-semibold uppercase tracking-[0.26em] text-[color:var(--marca-rose)]";
const linkColuna =
  "text-[color:var(--marca-fundo)]/80 transition-colors hover:text-[color:var(--marca-fundo)] focus-visible:outline-[color:var(--marca-rose)]";
const botaoRede =
  "grid h-10 w-10 place-items-center rounded-full border border-[color:var(--marca-fundo)]/25 text-[color:var(--marca-fundo)]/85 transition-colors hover:border-[color:var(--marca-rose)] hover:text-[color:var(--marca-rose)]";

export function Footer() {
  const dias = resumoDiasAbertos();

  return (
    <footer className="bg-[color:var(--marca-cacau)] text-[color:var(--marca-fundo)]">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-12 px-5 pt-20 pb-14 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10">
        <div className="col-span-2 lg:col-span-4">
          <a
            href="/"
            aria-label={`${ESTABELECIMENTO.nome} — início`}
            className="inline-block rounded-sm"
          >
            <BrandMark invertido />
          </a>

          <p className="mt-6 max-w-xs text-sm leading-relaxed text-[color:var(--marca-fundo)]/75">
            {ESTABELECIMENTO.descricaoCurta}
          </p>

          {(INSTAGRAM || WHATSAPP_LINK) && (
            <div className="mt-6 flex gap-3">
              {INSTAGRAM && (
                <a
                  href={INSTAGRAM.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram ${INSTAGRAM.rotulo} (abre em nova aba)`}
                  className={botaoRede}
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {WHATSAPP_LINK && (
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp do ${ESTABELECIMENTO.nome} (abre em nova aba)`}
                  className={botaoRede}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          )}
        </div>

        <nav aria-label="Rodapé — navegação" className="lg:col-span-2 lg:col-start-6">
          <h2 className={tituloColuna}>Explore</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {navegacao.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={linkColuna}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <h2 className={tituloColuna}>Acesso</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {acesso.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={linkColuna}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-3">
          <h2 className={tituloColuna}>Atendimento</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {dias && (
              <li className="text-[color:var(--marca-fundo)]/80">
                {dias}
                <a href="/#contato" className={`${linkColuna} ml-2 underline underline-offset-4`}>
                  ver horários
                </a>
              </li>
            )}
            <li>
              <a href="/agendar" className={linkColuna}>
                Agendamento online
              </a>
            </li>
            {WHATSAPP_LINK && (
              <li>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkColuna} whitespace-nowrap`}
                >
                  {WHATSAPP_DISPLAY ?? "WhatsApp"}
                </a>
              </li>
            )}
            {INSTAGRAM && (
              <li>
                <a
                  href={INSTAGRAM.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkColuna}
                >
                  {INSTAGRAM.rotulo}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 border-t border-[color:var(--marca-fundo)]/15 py-7 text-xs text-[color:var(--marca-fundo)]/70 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {ESTABELECIMENTO.nome}. Todos os direitos reservados.
          </span>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legais.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="transition-colors hover:text-[color:var(--marca-fundo)]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
