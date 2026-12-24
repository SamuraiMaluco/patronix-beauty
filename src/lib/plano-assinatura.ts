/*
 * Regras puras dos planos de assinatura. A duração é sempre em MESES de
 * calendário (coluna `duracaoMeses`); a coluna legada `duracaoDias` não é
 * mais lida.
 */

export const DURACAO_PLANO_MESES_MAXIMA = 24;

/** Soma meses de calendário; 31/01 + 1 mês = último dia de fevereiro. */
export function adicionarMeses(data: Date, meses: number): Date {
  const resultado = new Date(data);
  const diaOriginal = resultado.getDate();

  resultado.setDate(1);
  resultado.setMonth(resultado.getMonth() + Math.max(1, meses));

  const ultimoDia = new Date(resultado.getFullYear(), resultado.getMonth() + 1, 0).getDate();

  resultado.setDate(Math.min(diaOriginal, ultimoDia));

  return resultado;
}

export function rotuloDuracao(meses: number): string {
  return meses === 1 ? "1 mês" : `${meses} meses`;
}

export type UsoParaEconomia = {
  quantidadeCortes: number;
  /** Preço avulso do serviço coberto pela assinatura. */
  precoServicoCentavos: number;
  plano: { precoCentavos: number; cortesPorCiclo: number };
};

/**
 * Economia dos atendimentos já usados: preço avulso menos o custo
 * proporcional de cada atendimento no pacote. Nunca negativa.
 */
export function calcularEconomiaAssinatura(usos: UsoParaEconomia[]): number {
  const total = usos.reduce((soma, uso) => {
    const custoUnitario = uso.plano.precoCentavos / Math.max(1, uso.plano.cortesPorCiclo);

    return soma + uso.precoServicoCentavos - custoUnitario * uso.quantidadeCortes;
  }, 0);

  return Math.max(0, Math.round(total));
}
