import { createServerFn } from "@tanstack/react-start";

async function getPrisma() {
  const { prisma } = await import("../prisma.server");

  return prisma;
}

async function exigirUsuarioLogado() {
  const { obterUsuarioAtual } = await import("../session.server");

  const usuario = await obterUsuarioAtual();

  if (!usuario) {
    throw new Error("Você precisa estar logado.");
  }

  return usuario;
}

function calcularPontos(valorCentavos: number) {
  return Math.floor(valorCentavos / 100);
}

export const clienteBuscarFidelidade = createServerFn({
  method: "GET",
}).handler(async () => {
  const usuario = await exigirUsuarioLogado();

  const prisma = await getPrisma();

  const [agendamentosConcluidos, pagamentosAssinatura] =
    await Promise.all([
      prisma.agendamento.findMany({
        where: {
          clienteId: usuario.id,
          status: "CONCLUIDO",
        },
        orderBy: {
          inicio: "desc",
        },
        select: {
          id: true,
          inicio: true,
          valorPagoCentavos: true,
          formaPagamento: true,
          servico: {
            select: {
              nome: true,
              precoCentavos: true,
            },
          },
          profissional: {
            select: {
              nome: true,
            },
          },
        },
      }),

      prisma.pagamentoAssinatura.findMany({
        where: {
          assinatura: {
            clienteId: usuario.id,
          },
        },
        orderBy: {
          pagoEm: "desc",
        },
        select: {
          id: true,
          pagoEm: true,
          valorCentavos: true,
          formaPagamento: true,
          assinatura: {
            select: {
              plano: {
                select: {
                  nome: true,
                },
              },
            },
          },
        },
      }),
    ]);

  const eventosAtendimentos = agendamentosConcluidos.map(
    (agendamento) => {
      const valorCentavos =
        agendamento.valorPagoCentavos ??
        agendamento.servico.precoCentavos;

      return {
        id: `agendamento-${agendamento.id}`,
        tipo: "ATENDIMENTO" as const,
        titulo: agendamento.servico.nome,
        descricao: `Atendimento com ${agendamento.profissional.nome}`,
        data: agendamento.inicio,
        valorCentavos,
        pontos: calcularPontos(valorCentavos),
      };
    },
  );

  const eventosAssinaturas = pagamentosAssinatura.map((pagamento) => {
    return {
      id: `assinatura-${pagamento.id}`,
      tipo: "ASSINATURA" as const,
      titulo: pagamento.assinatura.plano.nome,
      descricao: "Pagamento de assinatura",
      data: pagamento.pagoEm,
      valorCentavos: pagamento.valorCentavos,
      pontos: calcularPontos(pagamento.valorCentavos),
    };
  });

  const eventos = [...eventosAtendimentos, ...eventosAssinaturas].sort(
    (a, b) =>
      new Date(b.data).getTime() - new Date(a.data).getTime(),
  );

  const pontosTotais = eventos.reduce(
    (total, evento) => total + evento.pontos,
    0,
  );

  return {
    pontosTotais,
    eventos: eventos.slice(0, 10),
  };
});