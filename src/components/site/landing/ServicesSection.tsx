import { ArrowUpRight, Clock } from "lucide-react";

import { formatarDinheiro } from "./format";
import { CtaLink, Destaque, Eyebrow, TituloSecao } from "./primitives";
import { Reveal } from "./Reveal";

export type ServicoPublico = {
  id: string;
  nome: string;
  descricao?: string | null;
  duracaoMinutos: number;
  precoCentavos: number;
};

type ServicesSectionProps = {
  servicos: ServicoPublico[];
  carregando: boolean;
};

/** Serviços reais cadastrados no sistema (nome, duração e valor). */
export function ServicesSection({ servicos, carregando }: ServicesSectionProps) {
  return (
    <section id="servicos" aria-labelledby="servicos-titulo" className="bg-background">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:px-10 lg:py-32">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Serviços</Eyebrow>
            <TituloSecao id="servicos-titulo">
              Escolha o seu <Destaque>cuidado.</Destaque>
            </TituloSecao>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground lg:col-span-4 lg:col-start-9">
            Consulte a duração e o valor de cada serviço e siga direto para os horários disponíveis.
          </p>
        </Reveal>

        <div className="mt-14 lg:mt-16" aria-busy={carregando}>
          {carregando && (
            <div role="status">
              <span className="sr-only">Carregando serviços...</span>
              <ul aria-hidden="true" className="grid gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((item) => (
                  <li key={item} className="h-32 animate-pulse rounded-2xl bg-surface-elevated" />
                ))}
              </ul>
            </div>
          )}

          {!carregando && servicos.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center text-sm text-muted-foreground">
              Nenhum serviço disponível no momento.
            </p>
          )}

          {servicos.length > 0 && (
            <Reveal>
              <ul className="grid gap-4 sm:grid-cols-2">
                {servicos.map((servico) => (
                  <li key={servico.id}>
                    <a
                      href="/agendar"
                      aria-label={`Agendar ${servico.nome}, ${formatarDinheiro(servico.precoCentavos)}, ${servico.duracaoMinutos} minutos`}
                      className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-6 transition-[border-color,box-shadow,transform] duration-300 hover:border-gold/40 hover:shadow-premium motion-safe:hover:-translate-y-0.5 sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-display text-[1.6rem] leading-tight font-semibold text-foreground">
                            {servico.nome}
                          </h3>
                          {servico.descricao && (
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                              {servico.descricao}
                            </p>
                          )}
                        </div>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border text-foreground/60 transition-colors duration-300 group-hover:border-gold group-hover:bg-primary group-hover:text-primary-foreground">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          {servico.duracaoMinutos} min
                        </span>
                        <span className="font-semibold tabular-nums text-gold">
                          {formatarDinheiro(servico.precoCentavos)}
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <div className="mt-12 flex justify-center">
            <CtaLink href="/agendar">Ver horários disponíveis</CtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
