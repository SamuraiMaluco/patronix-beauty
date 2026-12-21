import { CalendarClock, Gift, Link2, Sparkles, TicketPercent, UsersRound } from "lucide-react";

import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { Destaque, Eyebrow, TituloSecao } from "./primitives";
import { Reveal } from "./Reveal";

/**
 * Recursos que já existem no sistema. Diferenciais específicos de um salão
 * (ambiente, técnicas, produtos próprios) devem vir da personalização futura.
 */
const diferenciais = [
  {
    icone: CalendarClock,
    titulo: "Agendamento online",
    texto: "Escolha serviço, profissional e horário em poucos passos, sem precisar criar conta.",
  },
  {
    icone: Link2,
    titulo: "Gestão do seu horário",
    texto: "Receba o link do agendamento para consultar ou cancelar quando precisar.",
  },
  {
    icone: Sparkles,
    titulo: "Assinatura",
    texto: "Planos com atendimentos inclusos e condições especiais para assinantes.",
  },
  {
    icone: Gift,
    titulo: "Fidelidade e histórico",
    texto: "Na sua conta, acompanhe pontos, recompensas, atendimentos anteriores e benefícios.",
  },
  {
    icone: TicketPercent,
    titulo: "Cupons",
    texto: "Campanhas e cupons de desconto disponíveis na sua área de cliente.",
  },
  {
    icone: UsersRound,
    titulo: "Equipe de profissionais",
    texto: "Cada profissional com agenda própria e horários reais de disponibilidade.",
  },
];

export function BenefitsSection() {
  return (
    <section id="diferenciais" aria-labelledby="diferenciais-titulo" className="bg-background">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:px-10 lg:py-32">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Experiência</Eyebrow>
            <TituloSecao id="diferenciais-titulo">
              Tudo o que acompanha <Destaque>a sua visita.</Destaque>
            </TituloSecao>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground lg:col-span-4 lg:col-start-9">
            Recursos do {ESTABELECIMENTO.nome} para você cuidar da sua agenda com tranquilidade.
          </p>
        </Reveal>

        <Reveal delay={1}>
          <ul className="mt-14 grid gap-x-10 gap-y-2 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
            {diferenciais.map((item) => {
              const Icone = item.icone;

              return (
                <li key={item.titulo} className="flex gap-5 border-t border-border py-8">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-soft text-gold">
                    <Icone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-foreground">
                      {item.titulo}
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                      {item.texto}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
