import { ESTABELECIMENTO, iniciaisMarca } from "@/lib/estabelecimento";
import { cn } from "@/lib/utils";

type LogotipoProps = {
  /** "sm" para menus compactos, "md" cabeçalho/rodapé, "lg" painéis. */
  tamanho?: "sm" | "md" | "lg";
  /** Mostra nome e segmento ao lado do símbolo. */
  comNome?: boolean;
  /** Versão para fundos escuros. */
  invertido?: boolean;
  className?: string;
};

const SIMBOLO = {
  sm: "h-8 w-8 text-[13px]",
  md: "h-10 w-10 text-[15px]",
  lg: "h-20 w-20 text-3xl",
};
const NOME = { sm: "text-lg", md: "text-[1.35rem]", lg: "text-4xl" };

/**
 * Logotipo da marca. Usa a imagem configurada em
 * ESTABELECIMENTO.logotipo; sem ela, desenha um monograma serifado com as
 * iniciais dentro de um arco — provisório até o salão ter logotipo próprio.
 */
export function Logotipo({
  tamanho = "md",
  comNome = true,
  invertido = false,
  className,
}: LogotipoProps) {
  const logo = ESTABELECIMENTO.logotipo;

  return (
    <span className={cn("flex items-center gap-3", className)}>
      {logo ? (
        <img
          src={logo.src}
          alt={comNome ? "" : logo.alt}
          className={cn(
            "w-auto object-contain",
            tamanho === "lg" ? "h-20" : tamanho === "md" ? "h-10" : "h-8",
          )}
        />
      ) : (
        <span
          aria-hidden={comNome}
          className={cn(
            "grid shrink-0 place-items-center rounded-t-full rounded-b-[0.9rem] border font-display italic",
            invertido
              ? "border-[color:var(--marca-rose)] text-[color:var(--marca-fundo)]"
              : "border-gold/40 bg-surface text-gold",
            SIMBOLO[tamanho],
          )}
        >
          {iniciaisMarca()}
        </span>
      )}

      {comNome && (
        <span className="flex min-w-0 flex-col leading-none">
          <span
            className={cn(
              "truncate font-display tracking-[-0.01em]",
              invertido ? "text-[color:var(--marca-fundo)]" : "text-foreground",
              NOME[tamanho],
            )}
          >
            {ESTABELECIMENTO.nome}
          </span>
          <span
            className={cn(
              "mt-1 truncate text-[10px] font-medium uppercase tracking-[0.26em]",
              invertido ? "text-[color:var(--marca-rose)]" : "text-muted-foreground",
            )}
          >
            {ESTABELECIMENTO.segmentoRotulo}
          </span>
        </span>
      )}
    </span>
  );
}
