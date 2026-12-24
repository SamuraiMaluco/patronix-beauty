import { useEffect } from "react";
import { FlaskConical } from "lucide-react";

import { gerarPessoaFicticia, type PessoaFicticia } from "@/lib/demo/dados-ficticios";
import { modoDemonstracao } from "@/lib/demo/modo";

/**
 * Preenche o formulário com uma pessoa fictícia, para que ninguém digite
 * dados pessoais reais. Fora da demonstração não exibe nem preenche nada.
 * O preenchimento ocorre após a montagem (o sorteio não pode variar entre a
 * página gerada no servidor e a do navegador).
 */
export function AvisoDadosFicticios({
  vazio,
  aoPreencher,
}: {
  /** Formulário sem dados: dispara um novo preenchimento. */
  vazio: boolean;
  aoPreencher: (pessoa: PessoaFicticia) => void;
}) {
  const ativo = modoDemonstracao();

  useEffect(() => {
    if (ativo && vazio) {
      aoPreencher(gerarPessoaFicticia());
    }
    // Só reage ao formulário ficar vazio; `aoPreencher` muda a cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo, vazio]);

  if (!ativo) {
    return null;
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-gold/30 bg-gold-soft p-3 text-sm">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
      <div className="min-w-0">
        <p>Dados fictícios preenchidos automaticamente. Não informe dados reais.</p>
        <button
          type="button"
          onClick={() => aoPreencher(gerarPessoaFicticia())}
          className="mt-1 font-medium text-gold underline underline-offset-4"
        >
          Usar outra pessoa fictícia
        </button>
      </div>
    </div>
  );
}
