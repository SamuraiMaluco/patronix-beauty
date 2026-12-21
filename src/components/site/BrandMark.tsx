import { Logotipo } from "@/components/marca/Logotipo";

type BrandMarkProps = {
  /** "md" para cabeçalho/rodapé; "lg" para painéis institucionais. */
  size?: "md" | "lg";
  /** Exibe o nome comercial e o segmento ao lado do símbolo. */
  withWordmark?: boolean;
  invertido?: boolean;
  className?: string;
};

/** Atalho mantido por compatibilidade: delega ao Logotipo da marca. */
export function BrandMark({
  size = "md",
  withWordmark = true,
  invertido,
  className,
}: BrandMarkProps) {
  return (
    <Logotipo tamanho={size} comNome={withWordmark} invertido={invertido} className={className} />
  );
}
