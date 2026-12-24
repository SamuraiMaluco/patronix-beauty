import { modoDemonstracao } from "./modo.ts";

/**
 * Barreira única de operações externas (e-mail, pagamento, bancos, OAuth).
 * Todo módulo de servidor que fala com um serviço externo consulta esta
 * função antes da chamada; o teste `demo-operacoes-externas.test.ts` falha se
 * surgir uma chamada nova sem ela.
 */
export function operacaoExternaBloqueada(descricao: string): boolean {
  if (!modoDemonstracao()) {
    return false;
  }

  console.info(`[Demonstração] Operação externa bloqueada: ${descricao}.`);

  return true;
}

export function exigirOperacaoExternaPermitida(descricao: string): void {
  if (operacaoExternaBloqueada(descricao)) {
    throw new Error("Operação externa desativada no ambiente de demonstração.");
  }
}
