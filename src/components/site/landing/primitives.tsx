import type { AnchorHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Peças tipográficas e de ação compartilhadas pelas páginas públicas.
 * Centralizam o vocabulário visual (sobretítulo com fio, botões em pílula,
 * títulos serifados) para que todas as seções falem a mesma língua.
 */

type EyebrowProps = {
  children: ReactNode;
  className?: string;
  /** Centraliza e coloca fios dos dois lados. */
  centered?: boolean;
};

export function Eyebrow({ children, className, centered = false }: EyebrowProps) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold",
        centered && "justify-center",
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-8 bg-[color:var(--marca-rose)]" />
      <span>{children}</span>
      {centered && <span aria-hidden="true" className="h-px w-8 bg-[color:var(--marca-rose)]" />}
    </p>
  );
}

/** Título de seção serifado, com destaque opcional em itálico bordô. */
export function TituloSecao({
  id,
  children,
  className,
  as: Tag = "h2",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Tag
      id={id}
      className={cn(
        "font-display mt-5 text-[2.4rem] leading-[1.05] font-semibold text-foreground sm:text-5xl lg:text-[3.5rem]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Destaque({ children }: { children: ReactNode }) {
  return <em className="font-medium text-gold italic">{children}</em>;
}

type CtaVariant = "solid" | "outline" | "light";

const ctaBase =
  "group inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-medium tracking-[0.01em] transition-[background-color,border-color,color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2";

const ctaVariants: Record<CtaVariant, string> = {
  solid:
    "bg-primary text-primary-foreground shadow-gold hover:bg-[color:var(--marca-bordo-escuro)]",
  outline:
    "border border-foreground/20 bg-surface/60 text-foreground hover:border-gold hover:text-gold",
  light:
    "bg-[color:var(--marca-fundo)] text-[color:var(--marca-cacau)] hover:bg-[color:var(--marca-bege)]",
};

type CtaLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: CtaVariant;
  /** Oculta a seta (para rótulos muito longos em telas estreitas). */
  semSeta?: boolean;
};

export function CtaLink({
  variant = "solid",
  semSeta = false,
  className,
  children,
  ...props
}: CtaLinkProps) {
  return (
    <a className={cn(ctaBase, ctaVariants[variant], className)} {...props}>
      {children}
      {!semSeta && (
        <ArrowRight
          className="h-4 w-4 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </a>
  );
}
