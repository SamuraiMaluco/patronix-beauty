import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  LogIn,
  Sparkles,
  UserRound,
} from "lucide-react";

import {
  CardProfissional,
  GradeProfissionais,
  colunasParaQuantidade,
} from "@/components/agendamento/CardProfissional";
import { Navbar } from "@/components/site/Navbar";
import { WHATSAPP_LINK } from "@/components/site/WhatsAppButton";
import {
  useInvalidarOcupacaoAgenda,
  useOcupacaoAgenda,
} from "@/hooks/use-ocupacao-agenda";
import {
  FUNCIONAMENTO_POR_DIA,
  calcularHorariosDisponiveis,
  diaSemanaDaData,
  periodoDoHorario,
  proximosDiasDeFuncionamento,
} from "@/lib/agenda-regras";
import {
  agendarComoVisitante,
  consultarOcupacaoPublica,
  listarDadosAgendamentoOnline,
} from "@/lib/api/agendamento-publico.functions";
import { formatarCpf, validarCpf } from "@/lib/cpf";
import { validarNomeCompleto } from "@/lib/nome-pessoa";
import { formatarTelefone, validarTelefone } from "@/lib/telefone";
import { ESTABELECIMENTO } from "@/lib/estabelecimento";

import { AvisoDadosFicticios } from "@/components/demo/AvisoDadosFicticios";
import { modoDemonstracao } from "@/lib/demo/modo";

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [{ title: `Agende seu horário — ${ESTABELECIMENTO.nome}` }],
  }),
  beforeLoad: ({ context }) => {
    // Cliente com conta agenda pela própria área (dados já preenchidos,
    // assinatura e cupons).
    if (context.usuario?.papel === "CLIENTE") {
      throw redirect({ to: "/cliente/agendamentos" });
    }
  },
  component: AgendarPage,
});

type Servico = {
  id: string;
  nome: string;
  descricao: string | null;
  duracaoMinutos: number;
  precoCentavos: number;
};

type Profissional = {
  id: string;
  nome: string;
  descricao: string | null;
  fotoUrl: string | null;
};

type Confirmacao = {
  servicoNome: string;
  profissionalNome: string;
  inicio: string;
  fim: string;
  duracaoMinutos: number;
  valorCentavos: number;
  status: string;
  nomeInformado: string;
  tokenGestao: string;
};

type Campo = "nome" | "cpf" | "telefone";

const TIMEZONE = "America/Sao_Paulo";

function formatarMoeda(centavos: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(centavos / 100);
}

function rotuloDia(dataInput: string): { semana: string; dia: string } {
  const [ano, mes, dia] = dataInput.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));

  return {
    semana: new Intl.DateTimeFormat("pt-BR", {
      weekday: "short",
      timeZone: "UTC",
    })
      .format(data)
      .replace(".", ""),
    dia: new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      timeZone: "UTC",
    }).format(data),
  };
}

function formatarDataLonga(valor: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: TIMEZONE,
  }).format(new Date(valor));
}

function formatarHora(valor: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIMEZONE,
  }).format(new Date(valor));
}

function novaChaveIdempotencia(): string {
  // randomUUID só existe em contexto seguro (HTTPS/localhost).
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function Etapa({
  numero,
  titulo,
  descricao,
  children,
  id,
}: {
  numero: number;
  titulo: string;
  descricao?: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_0_rgba(48,38,36,0.03)] sm:p-7"
    >
      <div className="mb-5 flex items-start gap-4">
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-soft text-sm font-semibold tabular-nums text-gold"
        >
          {numero}
        </span>
        <div className="min-w-0 pt-0.5">
          <h2 id={`${id}-titulo`} className="font-display text-2xl leading-tight font-semibold sm:text-[1.7rem]">
            {titulo}
          </h2>
          {descricao && (
            <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function AgendarPage() {
  const carregarDados = useServerFn(listarDadosAgendamentoOnline);
  const consultarOcupacao = useServerFn(consultarOcupacaoPublica);
  const agendar = useServerFn(agendarComoVisitante);
  const invalidarOcupacao = useInvalidarOcupacaoAgenda();

  const [servicos, setServicos] = useState<Servico[]>([]);
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState("");

  const [servicoId, setServicoId] = useState("");
  const [profissionalId, setProfissionalId] = useState("");
  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horario, setHorario] = useState("");

  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [errosCampo, setErrosCampo] = useState<Partial<Record<Campo, string>>>({});
  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({});

  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);
  const [linkCopiado, setLinkCopiado] = useState(false);

  // Uma chave por tentativa de agendamento: cliques repetidos ou reenvio da
  // mesma solicitação não criam duas reservas.
  const chaveRef = useRef<string>("");

  const etapaHorarioRef = useRef<HTMLDivElement>(null);
  const etapaDadosRef = useRef<HTMLDivElement>(null);
  const topoRef = useRef<HTMLDivElement>(null);

  const proximosDias = useMemo(() => proximosDiasDeFuncionamento(), []);

  useEffect(() => {
    let ativo = true;

    carregarDados()
      .then((dados) => {
        if (!ativo) return;
        setServicos(dados.servicos);
        setProfissionais(dados.profissionais);
      })
      .catch((error) => {
        console.error(error);
        if (ativo) {
          setErroCarregamento("Não foi possível carregar os horários agora. Tente novamente em instantes.");
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [carregarDados]);

  useEffect(() => {
    if (!dataSelecionada && proximosDias[0]) {
      setDataSelecionada(proximosDias[0]);
    }
  }, [dataSelecionada, proximosDias]);

  const servico = servicos.find((item) => item.id === servicoId) ?? null;
  const profissional = profissionais.find((item) => item.id === profissionalId) ?? null;

  const ocupacao = useOcupacaoAgenda({
    escopo: "publica",
    profissionalId,
    data: dataSelecionada,
    buscar: async (idProfissional, data) => {
      const resultado = await consultarOcupacao({
        data: { profissionalId: idProfissional, data },
      });

      if (!resultado.sucesso) {
        throw new Error(resultado.mensagem);
      }

      return resultado.intervalos;
    },
  });

  const horarios = useMemo(() => {
    if (!servico || !dataSelecionada || !ocupacao.pronto) {
      return [];
    }

    return calcularHorariosDisponiveis({
      dataInput: dataSelecionada,
      duracaoMinutos: servico.duracaoMinutos,
      indisponibilidades: ocupacao.intervalos,
    });
  }, [servico, dataSelecionada, ocupacao.pronto, ocupacao.intervalos]);

  const horariosPorPeriodo = useMemo(() => {
    const ordem = ["Manhã", "Tarde", "Noite"] as const;

    return ordem
      .map((periodo) => ({
        periodo,
        horarios: horarios.filter((item) => periodoDoHorario(item) === periodo),
      }))
      .filter((grupo) => grupo.horarios.length > 0);
  }, [horarios]);

  // Mantém o horário escolhido só enquanto continuar válido.
  useEffect(() => {
    if (horario && ocupacao.pronto && !horarios.includes(horario)) {
      setHorario("");
    }
  }, [horario, horarios, ocupacao.pronto]);

  function validarCampo(campo: Campo, valor: string): string {
    if (campo === "nome") {
      const r = validarNomeCompleto(valor);
      return r.valido ? "" : r.mensagem;
    }

    if (campo === "cpf") {
      const r = validarCpf(valor);
      return r.valido ? "" : r.mensagem;
    }

    const r = validarTelefone(valor);
    return r.valido ? "" : r.mensagem;
  }

  function erroVisivel(campo: Campo, valor: string): string {
    if (errosCampo[campo]) return errosCampo[campo] ?? "";
    if (!tocados[campo]) return "";
    return validarCampo(campo, valor);
  }

  function rolarPara(ref: React.RefObject<HTMLDivElement | null>) {
    window.requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (enviando) return;

    setErroEnvio("");

    const erros: Partial<Record<Campo, string>> = {};
    (["nome", "cpf", "telefone"] as Campo[]).forEach((campo) => {
      const valor = campo === "nome" ? nome : campo === "cpf" ? cpf : telefone;
      const erro = validarCampo(campo, valor);
      if (erro) erros[campo] = erro;
    });

    setTocados({ nome: true, cpf: true, telefone: true });
    setErrosCampo(erros);

    if (Object.keys(erros).length > 0) {
      const primeiro = (["nome", "cpf", "telefone"] as Campo[]).find((c) => erros[c]);
      if (primeiro) document.getElementById(`campo-${primeiro}`)?.focus();
      return;
    }

    if (!servico || !profissional || !dataSelecionada || !horario) {
      setErroEnvio("Escolha serviço, profissional, dia e horário.");
      return;
    }

    if (!chaveRef.current) {
      chaveRef.current = novaChaveIdempotencia();
    }

    setEnviando(true);

    try {
      const resultado = await agendar({
        data: {
          servicoId: servico.id,
          profissionalId: profissional.id,
          data: dataSelecionada,
          horario,
          nome,
          cpf,
          telefone,
          chaveIdempotencia: chaveRef.current,
        },
      });

      if (!resultado.sucesso) {
        if ("campo" in resultado && resultado.campo) {
          setErrosCampo({ [resultado.campo]: resultado.mensagem });
          document.getElementById(`campo-${resultado.campo}`)?.focus();
          return;
        }

        setErroEnvio(resultado.mensagem);

        if (resultado.codigo === "HORARIO_OCUPADO" || resultado.codigo === "HORARIO_INVALIDO") {
          setHorario("");
          await invalidarOcupacao();
          rolarPara(etapaHorarioRef);
        }

        return;
      }

      chaveRef.current = "";
      setConfirmacao(resultado.confirmacao);
      void invalidarOcupacao();
      rolarPara(topoRef);
    } catch (error) {
      console.error(error);
      setErroEnvio(
        "Não foi possível concluir agora. Verifique sua conexão e toque em Confirmar novamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  function novoAgendamento() {
    setConfirmacao(null);
    setHorario("");

    // Na demonstração, cada novo agendamento é de outra pessoa fictícia.
    if (modoDemonstracao()) {
      setNome("");
      setCpf("");
      setTelefone("");
    }

    setLinkCopiado(false);
    setErroEnvio("");
    rolarPara(topoRef);
  }

  const linkGestao =
    confirmacao && typeof window !== "undefined"
      ? `${window.location.origin}/agendamento/gerenciar#${confirmacao.tokenGestao}`
      : "";

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(linkGestao);
      setLinkCopiado(true);
    } catch {
      setLinkCopiado(false);
    }
  }

  const prontoParaConfirmar = Boolean(servico && profissional && dataSelecionada && horario);

  return (
    <div className="landing-page min-h-screen bg-background text-foreground">
      <Navbar />

      <main id="conteudo-principal" className="mx-auto w-full max-w-6xl px-4 pb-24 pt-24 sm:px-6 lg:px-10 lg:pt-32">
        <div ref={topoRef} className="scroll-mt-24" />

        {confirmacao ? (
          <section
            aria-live="polite"
            className="mx-auto max-w-3xl rounded-[1.75rem] border border-border bg-surface p-6 shadow-premium sm:p-10"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-gold" aria-hidden="true" />
              <div className="min-w-0">
                <h1 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
                  Agendamento realizado com sucesso
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {confirmacao.nomeInformado.split(" ")[0]}, seu horário está reservado. A equipe
                  do {ESTABELECIMENTO.nome} vai confirmar o atendimento.
                </p>
              </div>
            </div>

            <dl className="mt-6 grid gap-3 rounded-xl border border-border bg-surface-elevated p-4 text-sm sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Serviço</dt>
                <dd className="mt-1 font-medium [overflow-wrap:anywhere]">{confirmacao.servicoNome}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Profissional</dt>
                <dd className="mt-1 font-medium [overflow-wrap:anywhere]">{confirmacao.profissionalNome}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Data</dt>
                <dd className="mt-1 font-medium capitalize">{formatarDataLonga(confirmacao.inicio)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Horário</dt>
                <dd className="mt-1 font-medium">
                  {formatarHora(confirmacao.inicio)} às {formatarHora(confirmacao.fim)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Valor</dt>
                <dd className="mt-1 font-medium">{formatarMoeda(confirmacao.valorCentavos)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Situação</dt>
                <dd className="mt-1 font-medium">
                  {confirmacao.status === "CONFIRMADO" ? "Confirmado" : "Aguardando confirmação da equipe"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3 rounded-xl border border-border bg-surface-elevated p-4 text-sm">
              <p className="font-medium">Precisa cancelar?</p>
              <p className="text-muted-foreground">
                Guarde este link: com ele você consulta ou cancela somente este agendamento. Não
                enviamos mensagem automática, então salve o link ou tire um print desta tela.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void copiarLink()}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-gold/50 px-5 text-sm text-gold transition hover:bg-gold-soft"
                >
                  {linkCopiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {linkCopiado ? "Link copiado" : "Copiar link do agendamento"}
                </button>
                <a
                  href={linkGestao}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border px-5 text-sm transition hover:bg-surface"
                >
                  Abrir link
                </a>
              </div>
              <p className="text-xs text-muted-foreground">
                Para remarcar ou tirar dúvidas, fale com o salão
                {WHATSAPP_LINK ? (
                  <>
                    {" "}pelo{" "}
                    <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="text-gold underline-offset-4 hover:underline">
                      WhatsApp
                    </a>
                  </>
                ) : (
                  " diretamente"
                )}
                .
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={novoAgendamento}
                className="inline-flex h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-medium text-gold-foreground transition hover:opacity-90"
              >
                Fazer outro agendamento
              </button>
              <Link
                to="/"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border px-6 text-sm transition hover:bg-surface"
              >
                Voltar ao site
              </Link>
            </div>
          </section>
        ) : (
          <>
            <header className="mb-8 lg:mb-10">
              <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
                <span aria-hidden="true" className="h-px w-8 bg-[color:var(--marca-rose)]" />
                {ESTABELECIMENTO.nome}
              </p>
              <h1 className="font-display mt-4 text-[2.6rem] leading-[1.02] font-semibold sm:text-6xl">
                Agende seu <em className="font-medium text-gold italic">horário</em>
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Escolha o serviço, o profissional e o horário. Para concluir, só precisamos do seu nome,
                CPF e telefone. <strong className="font-medium text-foreground">Não precisa criar uma conta.</strong>
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Já tem conta?{" "}
                <Link
                  to="/login"
                  search={{ redirect: "/cliente/agendamentos" }}
                  className="inline-flex items-center gap-1 text-gold underline-offset-4 hover:underline"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Entrar na minha conta
                </Link>{" "}
                para usar assinatura e cupons.
              </p>
            </header>

            {carregando ? (
              <div role="status" className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Carregando serviços e profissionais...
              </div>
            ) : erroCarregamento ? (
              <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
                {erroCarregamento}
              </div>
            ) : servicos.length === 0 || profissionais.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted-foreground">
                O agendamento online está indisponível no momento. Fale com o salão
                {WHATSAPP_LINK ? (
                  <>
                    {" "}pelo{" "}
                    <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="text-gold">
                      WhatsApp
                    </a>
                  </>
                ) : (
                  " diretamente"
                )}
                .
              </div>
            ) : (
              <form
                className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:gap-8"
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="min-w-0 space-y-5">
                <Etapa numero={1} id="etapa-servico" titulo="Escolha o serviço">
                  <div role="radiogroup" aria-label="Serviços" className="grid gap-2">
                    {servicos.map((item) => {
                      const ativo = item.id === servicoId;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="radio"
                          aria-checked={ativo}
                          onClick={() => {
                            setServicoId(item.id);
                            setErroEnvio("");
                          }}
                          className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                            ativo
                              ? "border-gold bg-gold-soft ring-1 ring-gold/30"
                              : "border-border bg-background hover:border-gold/40 hover:bg-surface-elevated"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${ativo ? "border-gold bg-primary text-primary-foreground" : "border-input"}`} aria-hidden="true">
                              {ativo && <Check className="h-3 w-3" />}
                            </span>
                            <span className="min-w-0">
                              <span className={`block font-medium [overflow-wrap:anywhere] ${ativo ? "text-gold" : ""}`}>
                                {item.nome}
                              </span>
                              <span className="mt-0.5 block text-xs text-muted-foreground">
                                {item.duracaoMinutos} min
                              </span>
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-medium">
                            {formatarMoeda(item.precoCentavos)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Etapa>

                <Etapa
                  numero={2}
                  id="etapa-barbeiro"
                  titulo="Escolha seu profissional"
                  descricao="Os horários mostrados são da agenda de quem você escolher."
                >
                  <GradeProfissionais colunasMaximas={colunasParaQuantidade(profissionais.length)}>
                    {profissionais.map((item) => (
                      <CardProfissional
                        key={item.id}
                        profissional={item}
                        ativo={item.id === profissionalId}
                        onSelecionar={() => {
                          if (item.id !== profissionalId) {
                            setProfissionalId(item.id);
                            setHorario("");
                            setErroEnvio("");
                          }
                        }}
                      />
                    ))}
                  </GradeProfissionais>
                </Etapa>

                <div ref={etapaHorarioRef} className="scroll-mt-24">
                  <Etapa numero={3} id="etapa-horario" titulo="Escolha o melhor horário para você">
                    {!servico || !profissional ? (
                      <p className="border-l-2 border-gold/50 px-4 py-2 text-sm text-muted-foreground">
                        Escolha o serviço e o profissional para ver os horários livres.
                      </p>
                    ) : (
                      <>
                        <div
                          role="radiogroup"
                          aria-label="Dia"
                          className="landing-scrollbar-hidden -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
                        >
                          {proximosDias.map((dia) => {
                            const ativo = dia === dataSelecionada;
                            const rotulo = rotuloDia(dia);
                            const regra = FUNCIONAMENTO_POR_DIA[diaSemanaDaData(dia)];

                            return (
                              <button
                                key={dia}
                                type="button"
                                role="radio"
                                aria-checked={ativo}
                                aria-label={`${rotulo.semana} ${rotulo.dia}, das ${regra?.abre} às ${regra?.fecha}`}
                                onClick={() => {
                                  setDataSelecionada(dia);
                                  setHorario("");
                                }}
                                className={`flex min-w-[4.25rem] shrink-0 flex-col items-center rounded-xl border px-3 py-2 text-sm transition ${
                                  ativo
                                    ? "border-gold bg-gold-soft/40 text-gold"
                                    : "border-border bg-background hover:border-gold/40 hover:bg-surface-elevated"
                                }`}
                              >
                                <span className="text-xs capitalize text-muted-foreground">{rotulo.semana}</span>
                                <span className="font-medium">{rotulo.dia}</span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-4" aria-live="polite">
                          {ocupacao.carregando ? (
                            <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              Carregando a agenda de {profissional.nome.split(" ")[0]}...
                            </p>
                          ) : ocupacao.erro ? (
                            <div role="alert" className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
                              <span>Não foi possível carregar os horários agora.</span>
                              <button
                                type="button"
                                onClick={() => void ocupacao.recarregar()}
                                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-destructive/40 px-4 text-xs"
                              >
                                Tentar novamente
                              </button>
                            </div>
                          ) : horarios.length === 0 ? (
                            <p className="rounded-xl border border-border bg-surface-elevated p-4 text-sm text-muted-foreground">
                              Sem horários livres neste dia com {profissional.nome.split(" ")[0]}. Escolha outro dia ou outro profissional.
                            </p>
                          ) : (
                            <div className="space-y-5">
                              {horariosPorPeriodo.map((grupo) => (
                                <div key={grupo.periodo}>
                                  <div className="mb-2 flex items-center gap-3">
                                    <span className="text-sm font-medium">{grupo.periodo}</span>
                                    <span className="h-px flex-1 bg-border" />
                                  </div>
                                  <div role="radiogroup" aria-label={`Horários da ${grupo.periodo.toLowerCase()}`} className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                                    {grupo.horarios.map((item) => {
                                      const ativo = item === horario;

                                      return (
                                        <button
                                          key={item}
                                          type="button"
                                          role="radio"
                                          aria-checked={ativo}
                                          onClick={() => {
                                            setHorario(item);
                                            setErroEnvio("");
                                            rolarPara(etapaDadosRef);
                                          }}
                                          className={`h-11 rounded-lg border text-sm transition ${
                                            ativo
                                              ? "border-gold bg-gold-soft/40 font-medium text-gold"
                                              : "border-border bg-background hover:border-gold/40 hover:bg-surface-elevated"
                                          }`}
                                        >
                                          {item}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <p className="mt-3 text-xs text-muted-foreground">
                          {servico.nome} dura {servico.duracaoMinutos} minutos. Só aparecem horários em que o atendimento inteiro cabe na agenda.
                        </p>
                      </>
                    )}
                  </Etapa>
                </div>

                <div ref={etapaDadosRef} className="scroll-mt-24">
                  <Etapa
                    numero={4}
                    id="etapa-dados"
                    titulo="Informe seus dados para concluir"
                    descricao="Não precisa criar uma conta nem senha."
                  >
                    <div className="grid gap-4">
                      <AvisoDadosFicticios
                        vazio={!nome && !cpf && !telefone}
                        aoPreencher={(pessoa) => {
                          setNome(pessoa.nome);
                          setCpf(formatarCpf(pessoa.cpf));
                          setTelefone(pessoa.telefone);
                          setErrosCampo({});
                        }}
                      />

                      <CampoTexto
                        campo="nome"
                        rotulo="Nome completo"
                        valor={nome}
                        erro={erroVisivel("nome", nome)}
                        autoComplete="name"
                        inputMode="text"
                        placeholder="Ex.: Maria Clara Souza"
                        maxLength={120}
                        onChange={(valor) => {
                          setNome(valor);
                          setErrosCampo((e) => ({ ...e, nome: undefined }));
                        }}
                        onBlur={() => setTocados((t) => ({ ...t, nome: true }))}
                      />

                      <CampoTexto
                        campo="cpf"
                        rotulo="CPF"
                        valor={cpf}
                        erro={erroVisivel("cpf", cpf)}
                        autoComplete="off"
                        inputMode="numeric"
                        placeholder="000.000.000-00"
                        maxLength={30}
                        onChange={(valor) => {
                          setCpf(formatarCpf(valor));
                          setErrosCampo((e) => ({ ...e, cpf: undefined }));
                        }}
                        onBlur={() => setTocados((t) => ({ ...t, cpf: true }))}
                      />

                      <CampoTexto
                        campo="telefone"
                        rotulo="Telefone ou WhatsApp"
                        tipo="tel"
                        valor={telefone}
                        erro={erroVisivel("telefone", telefone)}
                        autoComplete="tel-national"
                        inputMode="tel"
                        placeholder="(21) 98765-4321"
                        maxLength={30}
                        onChange={(valor) => {
                          setTelefone(formatarTelefone(valor));
                          setErrosCampo((e) => ({ ...e, telefone: undefined }));
                        }}
                        onBlur={() => setTocados((t) => ({ ...t, telefone: true }))}
                      />

                      <p className="text-xs leading-5 text-muted-foreground">
                        Usamos seu nome, CPF e telefone apenas para identificar seu agendamento,
                        falar com você sobre o atendimento e para procedimentos fiscais. O CPF não é
                        senha e não dá acesso a nenhuma conta. Saiba mais na{" "}
                        <Link to="/privacidade" className="text-gold underline-offset-4 hover:underline">
                          Política de Privacidade
                        </Link>
                        .
                      </p>
                    </div>
                  </Etapa>
                </div>

                </div>

                <section
                  aria-label="Resumo"
                  className="rounded-2xl border border-border bg-surface p-5 shadow-premium sm:p-7 lg:sticky lg:top-28"
                >
                  <h2 className="font-display text-2xl font-semibold">Resumo</h2>
                  <ul className="mt-4 grid gap-3 border-t border-border pt-4 text-sm">
                    <li className="flex min-w-0 items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {servico ? `${servico.nome} · ${formatarMoeda(servico.precoCentavos)}` : "Serviço não escolhido"}
                      </span>
                    </li>
                    <li className="flex min-w-0 items-center gap-2">
                      <UserRound className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {profissional ? profissional.nome : "Profissional não escolhido"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      <span className="capitalize">
                        {dataSelecionada ? `${rotuloDia(dataSelecionada).semana}, ${rotuloDia(dataSelecionada).dia}` : "Dia não escolhido"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      <span>{horario || "Horário não escolhido"}</span>
                    </li>
                  </ul>

                  {erroEnvio && (
                    <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                      {erroEnvio}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={enviando || !prontoParaConfirmar}
                    className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-gold transition hover:bg-[color:var(--marca-bordo-escuro)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                  >
                    {enviando ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Confirmando...
                      </>
                    ) : (
                      <>
                        Confirmar agendamento
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  {!prontoParaConfirmar && (
                    <p className="mt-2 text-center text-xs text-muted-foreground">
                      Escolha serviço, profissional, dia e horário para confirmar.
                    </p>
                  )}
                </section>
              </form>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function CampoTexto({
  campo,
  rotulo,
  valor,
  erro,
  onChange,
  onBlur,
  tipo = "text",
  autoComplete,
  inputMode,
  placeholder,
  maxLength,
}: {
  campo: Campo;
  rotulo: string;
  valor: string;
  erro: string;
  onChange: (valor: string) => void;
  onBlur: () => void;
  tipo?: "text" | "tel";
  autoComplete: string;
  inputMode: "text" | "numeric" | "tel";
  placeholder: string;
  maxLength: number;
}) {
  const id = `campo-${campo}`;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
      </label>
      <input
        id={id}
        name={campo}
        type={tipo}
        value={valor}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        maxLength={maxLength}
        required
        readOnly={modoDemonstracao()}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? `${id}-erro` : undefined}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className={`mt-1.5 h-12 w-full min-w-0 rounded-xl border bg-background px-4 text-base outline-none transition focus:border-gold focus:ring-2 focus:ring-ring/30 ${
          erro ? "border-destructive" : "border-input"
        }`}
      />
      {erro && (
        <p id={`${id}-erro`} className="mt-1 text-xs text-destructive">
          {erro}
        </p>
      )}
    </div>
  );
}
