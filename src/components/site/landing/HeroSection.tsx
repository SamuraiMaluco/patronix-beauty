import { CalendarCheck, Check } from "lucide-react";

import { ImagemOuComposicao } from "@/components/marca/ImagemOuComposicao";
import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { CtaLink, Destaque, Eyebrow } from "./primitives";

// Somente recursos que já existem no sistema.
const destaques = [
  "Agende sem criar conta",
  "Profissional à sua escolha",
  "Horários reais da agenda",
];

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-titulo"
      className="relative isolate overflow-hidden bg-gradient-ivory"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pt-28 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pt-36 lg:pb-28">
        <div className="lg:col-span-6">
          <Eyebrow className="landing-rise">{ESTABELECIMENTO.segmentoRotulo}</Eyebrow>

          <h1
            id="hero-titulo"
            className="font-display landing-rise landing-rise-1 mt-6 text-[3rem] leading-[0.98] font-semibold text-foreground sm:text-[4.2rem] lg:text-[5rem] xl:text-[5.6rem]"
          >
            Beleza com <br className="hidden sm:block" />
            <Destaque>hora marcada.</Destaque>
          </h1>

          <p className="landing-rise landing-rise-2 mt-7 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            Escolha o serviço, quem vai atender você e o horário disponível em poucos passos. Seu
            atendimento no {ESTABELECIMENTO.nome}, organizado do agendamento ao retorno.
          </p>

          <div className="landing-rise landing-rise-3 mt-9 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/agendar">Agendar horário</CtaLink>
            <CtaLink href="#servicos" variant="outline" semSeta>
              Ver serviços
            </CtaLink>
          </div>

          <ul className="landing-rise landing-rise-3 mt-10 flex flex-col gap-3 text-sm text-foreground/80 sm:flex-row sm:flex-wrap sm:gap-x-7">
            {destaques.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-gold-soft text-gold">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:col-start-8 lg:max-w-none">
          <ImagemOuComposicao
            imagem={ESTABELECIMENTO.imagens.abertura}
            prioridade
            className="landing-hero-media aspect-[4/5] w-full"
          >
            <div className="absolute -left-4 bottom-10 max-w-[15rem] rounded-2xl border border-border bg-surface/95 p-4 shadow-premium backdrop-blur sm:-left-10">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">Agendamento online</p>
                  <p className="text-xs text-muted-foreground">Serviço, profissional e horário</p>
                </div>
              </div>
            </div>
          </ImagemOuComposicao>
        </div>
      </div>
    </section>
  );
}
