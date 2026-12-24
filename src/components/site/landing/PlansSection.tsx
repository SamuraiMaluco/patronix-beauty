import { Check, Sparkles } from "lucide-react";

import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { rotuloDuracao } from "@/lib/plano-assinatura";
import { formatarDinheiro } from "./format";
import { CtaLink, Destaque, Eyebrow, TituloSecao } from "./primitives";
import { Reveal } from "./Reveal";

export type PlanoPublico = {
  id: string;
  nome: string;
  descricao?: string | null;
  precoCentavos: number;
  cortesPorCiclo: number;
  duracaoMeses: number;
};

type PlansSectionProps = {
  planos: PlanoPublico[];
};

const beneficios = [
  "Atendimentos inclusos no plano",
  "Agendamento online usando o saldo do pacote",
  "Saldo e validade sempre visíveis na sua conta",
  "Histórico de cada atendimento utilizado",
];

/** Planos reais cadastrados em Administração › Assinaturas. */
export function PlansSection({ planos }: PlansSectionProps) {
  // A API já ordena por preço crescente; o primeiro é o "a partir de".
  const menorPreco = planos[0]?.precoCentavos;

  return (
    <section id="assinatura" aria-labelledby="assinatura-titulo" className="bg-background">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:px-10 lg:py-32">
        <div className="overflow-hidden rounded-[2rem] border border-border bg-surface shadow-premium">
          <div className="grid lg:grid-cols-12">
            <Reveal className="p-8 sm:p-12 lg:col-span-6 lg:p-14">
              <Eyebrow>Clube de assinatura</Eyebrow>
              <TituloSecao id="assinatura-titulo" className="lg:text-[3.2rem]">
                Seu cuidado, <Destaque>todo mês.</Destaque>
              </TituloSecao>

              <ul className="mt-9 grid gap-4">
                {beneficios.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] text-foreground/85">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-soft text-gold">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              {menorPreco !== undefined && (
                <p className="mt-10">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                    Planos a partir de
                  </span>
                  <span className="font-display mt-1 block text-5xl font-semibold text-foreground tabular-nums">
                    {formatarDinheiro(menorPreco)}
                  </span>
                </p>
              )}

              <CtaLink href="/login" className="mt-10">
                Quero assinar
              </CtaLink>
            </Reveal>

            <Reveal
              delay={1}
              className="flex flex-col border-t border-border bg-surface-elevated p-8 sm:p-12 lg:col-span-6 lg:border-t-0 lg:border-l lg:p-14"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-2xl font-semibold text-foreground">
                    Planos disponíveis
                  </p>
                  <p className="text-xs text-muted-foreground">{ESTABELECIMENTO.nome}</p>
                </div>
              </div>

              {planos.length > 0 ? (
                <ul className="mt-8 grid gap-3">
                  {planos.map((plano) => (
                    <li
                      key={plano.id}
                      className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 rounded-2xl border border-border bg-surface p-5"
                    >
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold text-foreground">
                          {plano.nome}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {plano.cortesPorCiclo}{" "}
                          {plano.cortesPorCiclo === 1 ? "atendimento" : "atendimentos"} · validade de{" "}
                          {rotuloDuracao(plano.duracaoMeses)}
                        </p>
                        {plano.descricao && (
                          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                            {plano.descricao}
                          </p>
                        )}
                      </div>
                      <span className="text-lg font-semibold tabular-nums text-gold">
                        {formatarDinheiro(plano.precoCentavos)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted-foreground">
                  Os planos serão exibidos aqui assim que forem publicados pelo salão.
                </p>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
