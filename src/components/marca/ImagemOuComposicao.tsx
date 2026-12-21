import type { ReactNode } from "react";

import { iniciaisMarca, type ImagemMarca } from "@/lib/estabelecimento";
import { cn } from "@/lib/utils";

type Props = {
  imagem: ImagemMarca | null;
  /** Formato do quadro: arco editorial ou retângulo suave. */
  formato?: "arco" | "retangulo";
  className?: string;
  /** Conteúdo sobreposto (cartões flutuantes etc.). */
  children?: ReactNode;
  prioridade?: boolean;
};

/**
 * Quadro visual da marca. Com imagem configurada, exibe a foto e, se ela for
 * de banco de imagens, a legenda "Imagem ilustrativa". Sem imagem, desenha
 * uma composição gráfica neutra (tons da marca, arcos finos e monograma) —
 * nunca uma foto que possa ser confundida com o salão ou suas clientes.
 */
export function ImagemOuComposicao({
  imagem,
  formato = "arco",
  className,
  children,
  prioridade,
}: Props) {
  const forma = formato === "arco" ? "rounded-t-[999px] rounded-b-[2rem]" : "rounded-[2rem]";

  return (
    <figure className={cn("relative", className)}>
      <div className={cn("relative h-full w-full overflow-hidden", forma)}>
        {imagem ? (
          <img
            src={imagem.src}
            alt={imagem.alt}
            loading={prioridade ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <Composicao />
        )}
      </div>

      {children}

      {imagem && (imagem.ilustrativa || imagem.credito) && (
        <figcaption className="mt-3 text-right text-[11px] text-muted-foreground">
          {imagem.ilustrativa && "Imagem ilustrativa"}
          {imagem.ilustrativa && imagem.credito && " · "}
          {imagem.credito}
        </figcaption>
      )}
    </figure>
  );
}

function Composicao() {
  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full"
      style={{
        background:
          "radial-gradient(120% 80% at 30% 20%, var(--marca-superficie) 0%, transparent 60%), radial-gradient(90% 70% at 80% 85%, rgba(var(--marca-rose-rgb),0.55) 0%, transparent 70%), linear-gradient(160deg, var(--marca-bege) 0%, var(--marca-superficie-alt) 45%, rgba(var(--marca-rose-rgb),0.45) 100%)",
      }}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 500"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse
            key={i}
            cx="200"
            cy="560"
            rx={120 + i * 46}
            ry={300 + i * 46}
            stroke="var(--marca-bordo)"
            strokeOpacity={0.14 - i * 0.015}
            strokeWidth="1"
          />
        ))}
        <path
          d="M40 120 C 140 60, 260 60, 360 120"
          stroke="var(--marca-rose)"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-[9rem] italic leading-none text-[color:var(--marca-bordo)] opacity-[0.09] sm:text-[12rem]">
        {iniciaisMarca()}
      </span>
    </div>
  );
}
