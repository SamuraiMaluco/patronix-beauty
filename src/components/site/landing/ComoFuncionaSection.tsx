import { Destaque, Eyebrow, TituloSecao } from "./primitives";
import { Reveal } from "./Reveal";

// Etapas reais do agendamento público (/agendar).
const etapas = [
  { titulo: "Escolha o serviço", texto: "Veja duração e valor antes de seguir." },
  { titulo: "Escolha quem atende", texto: "Cada profissional tem a própria agenda." },
  { titulo: "Escolha o horário", texto: "Só aparecem horários realmente livres." },
  { titulo: "Confirme seus dados", texto: "Nome, CPF e telefone — sem criar conta." },
];

export function ComoFuncionaSection() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-titulo"
      className="border-y border-border bg-surface-elevated"
    >
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:px-10 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow centered>Como funciona</Eyebrow>
          <TituloSecao id="como-funciona-titulo">
            Agendar leva <Destaque>poucos minutos.</Destaque>
          </TituloSecao>
        </Reveal>

        <Reveal delay={1}>
          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {etapas.map((etapa, index) => (
              <li
                key={etapa.titulo}
                className="rounded-2xl border border-border bg-surface p-6 lg:p-7"
              >
                <span className="font-display text-5xl leading-none font-medium text-[color:var(--marca-rose)] italic">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-base font-semibold text-foreground">{etapa.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{etapa.texto}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
