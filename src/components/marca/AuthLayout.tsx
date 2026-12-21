import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { ImagemOuComposicao } from "./ImagemOuComposicao";
import { Logotipo } from "./Logotipo";

/**
 * Moldura das telas de acesso (login, cadastro, senha, convite): painel da
 * marca à esquerda (somente em telas largas) e o formulário à direita.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-surface-elevated lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <Link
          to="/"
          className="relative z-10 w-fit rounded-sm"
          aria-label={`${ESTABELECIMENTO.nome} — início`}
        >
          <Logotipo />
        </Link>

        <ImagemOuComposicao
          imagem={ESTABELECIMENTO.imagens.destaque}
          className="relative z-0 mx-auto my-10 aspect-[4/5] w-full max-w-sm"
        />

        <div className="relative z-10">
          <p className="font-display text-4xl leading-tight font-semibold text-foreground xl:text-5xl">
            Seu cuidado, <em className="font-medium text-gold italic">no seu tempo.</em>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Acompanhe agendamentos, assinatura, fidelidade e cupons em um só lugar.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-8">
        <Link
          to="/"
          className="mb-8 rounded-sm lg:hidden"
          aria-label={`${ESTABELECIMENTO.nome} — início`}
        >
          <Logotipo />
        </Link>
        {children}
      </main>
    </div>
  );
}
