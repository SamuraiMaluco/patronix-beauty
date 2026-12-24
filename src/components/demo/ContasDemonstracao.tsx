import { CONTAS_DEMONSTRACAO } from "@/lib/demo/contas";
import { modoDemonstracao } from "@/lib/demo/modo";

/** Atalho da tela de login: preenche o e-mail da conta escolhida. */
export function ContasDemonstracao({ aoEscolher }: { aoEscolher: (email: string) => void }) {
  if (!modoDemonstracao()) {
    return null;
  }

  return (
    <div className="mb-5 rounded-xl border border-gold/30 bg-gold-soft p-4">
      <p className="text-sm font-medium">Contas de demonstração</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Escolha um perfil e digite a senha da demonstração.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {Object.values(CONTAS_DEMONSTRACAO).map((conta) => (
          <button
            key={conta.email}
            type="button"
            onClick={() => aoEscolher(conta.email)}
            className="rounded-full border border-gold/40 bg-surface px-4 py-2 text-xs font-medium text-gold transition hover:bg-surface-elevated"
          >
            {conta.rotulo}
          </button>
        ))}
      </div>
    </div>
  );
}
