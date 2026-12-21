import { Link, useRouterState } from "@tanstack/react-router";
import { Crown, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Logotipo } from "@/components/marca/Logotipo";
import { ESTABELECIMENTO } from "@/lib/estabelecimento";

export type SidebarItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Agrupa itens no menu (cabeçalho exibido quando o grupo muda). */
  grupo?: string;
};

function NavItens({
  items,
  isActive,
  compacto,
}: {
  items: SidebarItem[];
  isActive: (to: string) => boolean;
  compacto?: boolean;
}) {
  return (
    <>
      {items.map((item, index) => {
        const active = isActive(item.to);
        const Icon = item.icon;
        const novoGrupo = item.grupo && item.grupo !== items[index - 1]?.grupo;

        return (
          <div key={item.to}>
            {novoGrupo && (
              <p
                className={`px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground ${index === 0 ? "pt-1" : "pt-5"}`}
              >
                {item.grupo}
              </p>
            )}
            <Link
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-lg px-3 text-sm transition ${compacto ? "min-h-12 py-3 font-medium" : "py-2.5"} ${
                active
                  ? "bg-gold-soft font-medium text-gold before:absolute before:top-2 before:bottom-2 before:left-0 before:w-0.5 before:rounded-full before:bg-[color:var(--marca-bordo)]"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${active ? "text-gold" : "text-muted-foreground"}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          </div>
        );
      })}
    </>
  );
}

function CartaoUsuario({
  user,
  inicial,
}: {
  user: { name: string; role: string; premium?: boolean };
  inicial: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/70 p-3">
      <div className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
        {inicial}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{user.name}</div>
        <div className="truncate text-xs text-muted-foreground">{user.role}</div>
        {user.premium && (
          <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-gold">
            <Crown className="h-3.5 w-3.5" aria-hidden="true" /> Assinante Premium
          </div>
        )}
      </div>
    </div>
  );
}

const botaoSair =
  "mt-3 flex h-10 items-center justify-center gap-2 rounded-lg border border-sidebar-border text-sm text-muted-foreground transition hover:border-gold/40 hover:bg-sidebar-accent hover:text-gold";

export function DashboardShell({
  items,
  title,
  user,
  children,
}: {
  items: SidebarItem[];
  title: string;
  user: { name: string; role: string; premium?: boolean };
  children: ReactNode;
}) {
  const { location } = useRouterState();
  const [menuAberto, setMenuAberto] = useState(false);

  const inicialUsuario = useMemo(() => {
    return user.name?.trim()?.[0]?.toUpperCase() || "U";
  }, [user.name]);

  useEffect(() => {
    setMenuAberto(false);
  }, [location.pathname]);

  // Fecha o menu móvel com Esc.
  useEffect(() => {
    if (!menuAberto) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuAberto(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuAberto]);

  function isActive(to: string) {
    return location.pathname === to;
  }

  return (
    <div className="min-h-screen bg-background lg:flex">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-5 focus:py-2.5 focus:text-sm focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-sidebar-border bg-sidebar/95 px-4 backdrop-blur lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <Logotipo tamanho="sm" comNome={false} />
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight">{ESTABELECIMENTO.nome}</p>
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
              {title}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuAberto(true)}
          className="grid h-10 w-10 place-items-center rounded-full border border-sidebar-border text-sidebar-foreground transition hover:bg-sidebar-accent"
          aria-label="Abrir menu"
          aria-expanded={menuAberto}
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {menuAberto && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]"
            onClick={() => setMenuAberto(false)}
            aria-label="Fechar menu"
          />

          <aside className="landing-menu-panel absolute left-0 top-0 flex h-full w-[84vw] max-w-80 flex-col border-r border-sidebar-border bg-sidebar shadow-premium">
            <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
              <Logotipo tamanho="sm" comNome={false} />
              <div className="min-w-0">
                <p className="truncate font-display text-lg leading-tight">
                  {ESTABELECIMENTO.nome}
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  {title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuAberto(false)}
                className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-sidebar-border text-sidebar-foreground transition hover:bg-sidebar-accent"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              aria-label="Menu principal"
              className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4"
            >
              <NavItens items={items} isActive={isActive} compacto />
            </nav>

            <div className="border-t border-sidebar-border p-4">
              <CartaoUsuario user={user} inicial={inicialUsuario} />
              <Link to="/logout" className={botaoSair}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </Link>
            </div>
          </aside>
        </div>
      )}

      <aside className="hidden h-screen w-[17rem] shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:sticky lg:top-0 lg:flex">
        <div className="border-b border-sidebar-border px-5 py-5">
          <Link to="/" className="block rounded-sm" aria-label={`${ESTABELECIMENTO.nome} — site`}>
            <Logotipo tamanho="sm" />
          </Link>
          <p className="mt-4 inline-flex rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
            {title}
          </p>
        </div>

        <nav aria-label="Menu principal" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-5">
          <NavItens items={items} isActive={isActive} />
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <CartaoUsuario user={user} inicial={inicialUsuario} />
          <Link to="/logout" className={botaoSair}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sair
          </Link>
        </div>
      </aside>

      <main id="conteudo" className="min-w-0 flex-1 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[2.1rem] leading-tight font-semibold sm:text-[2.6rem]">
          {title}
        </h1>

        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>

      {actions && (
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {actions}
        </div>
      )}
    </div>
  );
}
