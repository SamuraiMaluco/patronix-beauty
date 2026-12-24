import { modoDemonstracao } from "@/lib/demo/modo";

/** Crédito e aviso exibidos em todas as telas, somente na demonstração. */
export function FaixaDemonstracao() {
  if (!modoDemonstracao()) {
    return null;
  }

  return (
    <aside
      aria-label="Ambiente de demonstração"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-white/10 bg-[#101012] px-4 py-3 text-center text-xs text-[#F5F1EA]"
    >
      <img src="/media/patronix/patronix-symbol.webp" alt="" className="h-4 w-auto" />
      <strong className="font-semibold tracking-wide">Patronix One</strong>
      <span className="text-[#F5F1EA]/75">
        Ambiente de demonstração · dados fictícios · nenhuma cobrança ou mensagem real
      </span>
    </aside>
  );
}
