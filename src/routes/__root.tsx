import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { obterUsuarioAtualFn } from "../lib/api/auth.functions";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { cssVariaveisTema, TEMA } from "@/lib/tema";
import { FaixaDemonstracao } from "@/components/demo/FaixaDemonstracao";
import { modoDemonstracao } from "@/lib/demo/modo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">Erro 404</p>
        <h1 className="mt-4 font-display text-5xl text-foreground">Página não encontrada</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          O endereço acessado não existe ou foi alterado.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-4xl text-foreground">
          Não foi possível carregar esta página
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Ocorreu um erro inesperado. Tente novamente ou volte ao início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-input bg-surface px-6 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Voltar ao início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{
   queryClient: QueryClient }>()({
      beforeLoad: async () => {
    const usuario = await obterUsuarioAtualFn();

    return {
      usuario,
    };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${ESTABELECIMENTO.nome} — ${ESTABELECIMENTO.segmentoRotulo}` },
      { name: "description", content: ESTABELECIMENTO.descricaoCurta },
      { name: "author", content: ESTABELECIMENTO.nome },
      { property: "og:title", content: `${ESTABELECIMENTO.nome} — ${ESTABELECIMENTO.segmentoRotulo}` },
      { property: "og:description", content: ESTABELECIMENTO.descricaoCurta },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      ...(modoDemonstracao() ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      ...(TEMA.fontes.urlGoogleFonts
        ? [{ rel: "stylesheet", href: TEMA.fontes.urlGoogleFonts }]
        : []),
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
        {/* Tokens da marca (src/lib/tema.ts) — depois do CSS para prevalecer. */}
        <style dangerouslySetInnerHTML={{ __html: cssVariaveisTema() }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <FaixaDemonstracao />
    </QueryClientProvider>
  );
}
