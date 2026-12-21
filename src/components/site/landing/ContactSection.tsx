import { CalendarDays, Clock, Instagram, MapPin } from "lucide-react";

import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { INSTAGRAM } from "../Footer";
import { WhatsAppIcon } from "../WhatsAppIcon";
import { WHATSAPP_DISPLAY, WHATSAPP_LINK } from "../WhatsAppButton";
import { juntarDias, montarHorarioFuncionamento } from "./horarios";
import { Destaque, Eyebrow, TituloSecao } from "./primitives";
import { Reveal } from "./Reveal";

const itemContato =
  "flex items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] text-foreground/85 transition-colors hover:bg-surface-elevated hover:text-gold";

export function ContactSection() {
  const linhas = montarHorarioFuncionamento();
  const abertos = linhas.filter((linha) => linha.horario);
  const fechados = linhas.filter((linha) => !linha.horario).map((linha) => linha.dias);
  const endereco = ESTABELECIMENTO.endereco;

  return (
    <section
      id="contato"
      aria-labelledby="contato-titulo"
      className="border-t border-border bg-surface-elevated"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-28">
        <Reveal className="lg:col-span-5">
          <Eyebrow>Visite-nos</Eyebrow>
          <TituloSecao id="contato-titulo">
            Horários <Destaque>e contato.</Destaque>
          </TituloSecao>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
            Reserve seu horário pelo agendamento online.
            {WHATSAPP_LINK && " Para dúvidas, fale com a equipe pelo WhatsApp."}
          </p>
        </Reveal>

        <Reveal delay={1} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Clock className="h-4 w-4 text-gold" aria-hidden="true" />
              Funcionamento
            </h3>
            <dl className="mt-4 text-sm">
              {abertos.map((linha) => (
                <div
                  key={linha.dias}
                  className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-b-0"
                >
                  <dt className="text-foreground/85">{linha.dias}</dt>
                  <dd className="tabular-nums text-muted-foreground">{linha.horario}</dd>
                </div>
              ))}
              {fechados.length > 0 && (
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-foreground/85">{juntarDias(fechados)}</dt>
                  <dd className="text-muted-foreground">Fechado</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-3">
            <h3 className="px-3 pt-3 pb-2 text-sm font-semibold text-foreground">Contato</h3>
            <ul>
              <li>
                <a href="/agendar" className={itemContato}>
                  <CalendarDays className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  Agendamento online
                </a>
              </li>
              {WHATSAPP_LINK && (
                <li>
                  <a
                    href={WHATSAPP_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={itemContato}
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0 text-gold" />
                    {WHATSAPP_DISPLAY ?? "WhatsApp"}
                    <span className="sr-only">(abre o WhatsApp em nova aba)</span>
                  </a>
                </li>
              )}
              {INSTAGRAM && (
                <li>
                  <a
                    href={INSTAGRAM.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={itemContato}
                  >
                    <Instagram className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                    {INSTAGRAM.rotulo}
                    <span className="sr-only">(abre o Instagram em nova aba)</span>
                  </a>
                </li>
              )}
              {endereco && (
                <li className="flex items-start gap-3 px-4 py-3.5 text-[15px] text-foreground/85">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    {endereco.logradouro}
                    <br />
                    {endereco.cidade} – {endereco.uf}
                    {endereco.cep && ` · ${endereco.cep}`}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
