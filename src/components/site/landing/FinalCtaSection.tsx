import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { CtaLink } from "./primitives";
import { Reveal } from "./Reveal";

export function FinalCtaSection() {
  return (
    <section
      aria-labelledby="cta-final-titulo"
      className="bg-background px-5 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[color:var(--marca-bordo)] px-6 py-20 text-center sm:px-10 lg:py-28">
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 800 400"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx="400"
              cy="560"
              r={260 + i * 70}
              stroke="var(--marca-rose)"
              strokeOpacity={0.35 - i * 0.07}
            />
          ))}
        </svg>
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[color:var(--marca-rose)]">
            {ESTABELECIMENTO.nome}
          </p>
          <h2
            id="cta-final-titulo"
            className="font-display mx-auto mt-6 max-w-3xl text-[2.6rem] leading-[1.04] font-semibold text-[color:var(--marca-fundo)] sm:text-6xl"
          >
            Reserve o seu{" "}
            <em className="font-medium italic text-[color:var(--marca-bege)]">momento.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-[color:var(--marca-fundo)]/85">
            Agende em poucos passos, sem criar conta. Para assinar e acompanhar seus benefícios,
            entre na sua conta.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <CtaLink href="/agendar" variant="light">
              Agendar agora
            </CtaLink>
            <CtaLink
              href="/login"
              variant="outline"
              semSeta
              className="border-[color:var(--marca-fundo)]/40 bg-transparent text-[color:var(--marca-fundo)] hover:border-[color:var(--marca-fundo)] hover:bg-[color:var(--marca-fundo)]/10 hover:text-[color:var(--marca-fundo)]"
            >
              Entrar na minha conta
            </CtaLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
