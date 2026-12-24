import type { FormaPagamento, PlanoAssinatura, Prisma, StatusAgendamento } from "../../src/generated/prisma/client";
import {
  ALMOCO_FIM_MINUTOS,
  ALMOCO_INICIO_MINUTOS,
  converterHoraParaMinutos,
  dataInputNoFusoBarbearia,
  diaSemanaDaData,
  formatarMinutosComoHora,
  FUNCIONAMENTO_POR_DIA,
  instanteNoFusoBarbearia,
} from "../../src/lib/agenda-regras";
import {
  apurarAtendimentoConcluido,
  apurarVendaProduto,
  estornarApuracoesVenda,
  registrarPagamentoRepasse,
} from "../../src/lib/apuracao-financeira.server";
import { gerarHashSenha } from "../../src/lib/auth.server";
import {
  aplicarRegraComissao,
  aplicarRegraDistribuicao,
  obterOuCriarBeneficiario,
} from "../../src/lib/configuracao-financeira.server";
import { camposCpfParaArmazenar } from "../../src/lib/dados-pessoais.server";
import { CONTAS_DEMONSTRACAO } from "../../src/lib/demo/contas";
import {
  cpfFicticio,
  emailFicticio,
  PRIMEIROS_NOMES,
  SOBRENOMES,
} from "../../src/lib/demo/dados-ficticios";
import {
  materializarItemPrincipal,
  realocarRecebimentoAtendimento,
} from "../../src/lib/itens-atendimento.server";
import { TERMOS_USO_VERSAO } from "../../src/lib/legal.constants";
import { adicionarMeses } from "../../src/lib/plano-assinatura";

/*
 * Estado inicial da demonstração: pessoas, valores e movimentos fictícios.
 *
 * - Sorteio com semente fixa: a mesma data gera sempre os mesmos dados.
 * - Datas relativas a hoje: a agenda e os relatórios nunca ficam vazios.
 * - Comissões e repasses passam pelas MESMAS funções do sistema, para que
 *   financeiro, relatórios e comissões fechem entre si.
 */

type Tx = Prisma.TransactionClient;

const DIAS_PASSADOS = 95;
const DIAS_FUTUROS = 14;
const DIA_MS = 24 * 60 * 60 * 1000;
const MINUTO_MS = 60 * 1000;

function criarSorteio(semente: number) {
  let estado = semente;

  // mulberry32
  const proximo = () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    chance: (probabilidade: number) => proximo() < probabilidade,
    inteiro: (minimo: number, maximo: number) => minimo + Math.floor(proximo() * (maximo - minimo + 1)),
    item: <T>(lista: readonly T[]): T => lista[Math.floor(proximo() * lista.length)],
  };
}

function somarDias(data: string, dias: number): string {
  return new Date(Date.parse(`${data}T00:00:00Z`) + dias * DIA_MS).toISOString().slice(0, 10);
}

const SERVICOS = [
  { chave: "corte", nome: "Corte feminino", descricao: "Corte com lavagem e finalização.", minutos: 60, preco: 12000, custo: 800 },
  { chave: "masculino", nome: "Corte masculino", descricao: "Corte com máquina e tesoura.", minutos: 40, preco: 7000, custo: 400 },
  { chave: "escova", nome: "Escova modelada", descricao: "Lavagem e escova.", minutos: 45, preco: 9000, custo: 600 },
  { chave: "coloracao", nome: "Coloração", descricao: "Coloração completa com finalização.", minutos: 120, preco: 24000, custo: 5500 },
  { chave: "hidratacao", nome: "Hidratação profunda", descricao: "Tratamento de reposição hídrica.", minutos: 50, preco: 11000, custo: 1800 },
  { chave: "manicure", nome: "Manicure", descricao: "Cuidado das unhas com esmaltação.", minutos: 45, preco: 4500, custo: 500 },
  { chave: "pedicure", nome: "Pedicure", descricao: "Cuidado dos pés com esmaltação.", minutos: 45, preco: 5500, custo: 600 },
  { chave: "sobrancelhas", nome: "Design de sobrancelhas", descricao: "Desenho e finalização.", minutos: 30, preco: 5000, custo: 400 },
] as const;

type ChaveServico = (typeof SERVICOS)[number]["chave"];

// Serviços em que a assinatura costuma ser usada.
const COBERTOS: ChaveServico[] = ["corte", "hidratacao", "escova"];

const EQUIPE: {
  nome: string;
  email: string;
  descricao: string;
  servicos: ChaveServico[];
  comissaoServicosBps: number;
}[] = [
  {
    nome: CONTAS_DEMONSTRACAO.profissional.nome,
    email: CONTAS_DEMONSTRACAO.profissional.email,
    descricao: "Cortes, escova e tratamentos.",
    servicos: ["corte", "corte", "escova", "hidratacao", "coloracao"],
    comissaoServicosBps: 4000,
  },
  {
    nome: "Bruno Teixeira",
    email: emailFicticio("Bruno Teixeira"),
    descricao: "Cortes masculinos e femininos.",
    servicos: ["masculino", "masculino", "corte", "escova"],
    comissaoServicosBps: 4000,
  },
  {
    nome: "Larissa Moreira",
    email: emailFicticio("Larissa Moreira"),
    descricao: "Colorimetria e tratamentos.",
    servicos: ["coloracao", "coloracao", "hidratacao", "escova"],
    comissaoServicosBps: 4500,
  },
  {
    nome: "Renata Salles",
    email: emailFicticio("Renata Salles"),
    descricao: "Unhas e sobrancelhas.",
    servicos: ["manicure", "manicure", "pedicure", "sobrancelhas"],
    comissaoServicosBps: 4000,
  },
];

const PLANOS = [
  { nome: "Essencial", descricao: "Dois atendimentos para usar durante o mês.", preco: 16990, cortes: 2, meses: 1 },
  { nome: "Cuidado Mensal", descricao: "Quatro atendimentos no mês, um por semana.", preco: 31990, cortes: 4, meses: 1 },
  { nome: "Trimestral", descricao: "Doze atendimentos para usar em três meses.", preco: 89990, cortes: 12, meses: 3 },
] as const;

const PRODUTOS = [
  { nome: "Shampoo hidratante 300 ml", preco: 6900, custo: 3100 },
  { nome: "Condicionador hidratante 300 ml", preco: 7200, custo: 3300 },
  { nome: "Máscara de tratamento 250 g", preco: 9800, custo: 4400 },
  { nome: "Óleo finalizador 60 ml", preco: 8400, custo: 3600 },
  { nome: "Protetor térmico 200 ml", preco: 7600, custo: 3200 },
  { nome: "Creme para mãos 75 g", preco: 3900, custo: 1500 },
] as const;

const ORIGENS = [
  ["Instagram", 10], ["Google", 20], ["WhatsApp", 30], ["Indicação", 40],
  ["Tráfego pago", 50], ["Atendimento presencial", 60], ["Outros", 90],
] as const;

// Mesmas categorias criadas pelas migrations (a restauração limpa as tabelas).
const CATEGORIAS = [
  ["Anúncios e tráfego pago", "AQUISICAO_CLIENTES"], ["Campanhas de marketing", "AQUISICAO_CLIENTES"],
  ["Divulgação", "AQUISICAO_CLIENTES"], ["Agência de marketing", "AQUISICAO_CLIENTES"],
  ["Materiais publicitários", "AQUISICAO_CLIENTES"], ["Ações promocionais", "AQUISICAO_CLIENTES"],
  ["Outros custos de aquisição", "AQUISICAO_CLIENTES"], ["Insumos de atendimento", "CUSTO_VARIAVEL"],
  ["Taxas de meios de pagamento", "TAXA_TRANSACAO"], ["Tributos", "TRIBUTO"],
  ["Despesas operacionais", "DESPESA_OPERACIONAL"],
] as const;

const DESPESAS_MENSAIS: [descricao: string, categoria: string, valor: number, dia: number, origem?: string][] = [
  ["Aluguel do espaço", "Despesas operacionais", 320000, 5],
  ["Energia e água", "Despesas operacionais", 46000, 10],
  ["Contabilidade", "Despesas operacionais", 35000, 10],
  ["Insumos de atendimento", "Insumos de atendimento", 78000, 12],
  ["Taxas de cartão", "Taxas de meios de pagamento", 41000, 15],
  ["Impostos do mês", "Tributos", 98000, 20],
  ["Anúncios no Instagram", "Anúncios e tráfego pago", 60000, 8, "Instagram"],
];

const PAGAMENTOS: FormaPagamento[] = [
  "PIX", "PIX", "PIX", "PIX", "CARTAO_CREDITO", "CARTAO_CREDITO", "CARTAO_CREDITO",
  "CARTAO_DEBITO", "CARTAO_DEBITO", "DINHEIRO",
];

export async function semear(
  tx: Tx,
  { senha, agora }: { senha: string; agora: Date },
): Promise<Record<string, number>> {
  const sorteio = criarSorteio(20_261);
  const hoje = dataInputNoFusoBarbearia(agora);
  const senhaHash = await gerarHashSenha(senha);
  const inicioOperacao = instanteNoFusoBarbearia(somarDias(hoje, -DIAS_PASSADOS - 30), "09:00");
  const aceite = { termosVersaoAceita: TERMOS_USO_VERSAO, termosAceitosEm: inicioOperacao };

  // ------------------------------------------------------------------ catálogo
  const origens = new Map<string, string>();
  for (const [nome, ordem] of ORIGENS) {
    origens.set(nome, (await tx.origemAquisicao.create({ data: { nome, ordem } })).id);
  }

  const categorias = new Map<string, string>();
  for (const [nome, tipo] of CATEGORIAS) {
    categorias.set(nome, (await tx.categoriaDespesa.create({ data: { nome, tipo } })).id);
  }

  const servicos = new Map<ChaveServico, { id: string; nome: string; minutos: number; preco: number }>();
  for (const s of SERVICOS) {
    const { id } = await tx.servico.create({
      data: {
        nome: s.nome,
        descricao: s.descricao,
        duracaoMinutos: s.minutos,
        precoCentavos: s.preco,
        custoVariavelCentavos: s.custo,
        criadoEm: inicioOperacao,
      },
    });
    servicos.set(s.chave, { id, nome: s.nome, minutos: s.minutos, preco: s.preco });
  }

  const produtos = [];
  for (const p of PRODUTOS) {
    produtos.push(
      await tx.produto.create({
        data: { nome: p.nome, precoCentavos: p.preco, custoCentavos: p.custo, criadoEm: inicioOperacao },
      }),
    );
  }

  // -------------------------------------------------------------------- equipe
  const admin = await tx.usuario.create({
    data: {
      nome: CONTAS_DEMONSTRACAO.administracao.nome,
      email: CONTAS_DEMONSTRACAO.administracao.email,
      telefone: "11900000001",
      papel: "DONO",
      senhaHash,
      criadoEm: inicioOperacao,
      ...aceite,
    },
  });

  const equipe: ((typeof EQUIPE)[number] & { id: string; usuarioId: string })[] = [];
  for (const [indice, p] of EQUIPE.entries()) {
    const telefone = `1190000${String(indice + 2).padStart(4, "0")}`;
    const profissional = await tx.profissional.create({
      data: {
        nome: p.nome,
        telefone,
        descricao: p.descricao,
        criadoEm: inicioOperacao,
        usuario: {
          create: {
            nome: p.nome,
            email: p.email,
            telefone,
            papel: "FUNCIONARIO",
            senhaHash,
            criadoEm: inicioOperacao,
            ...aceite,
          },
        },
      },
    });
    equipe.push({ ...p, id: profissional.id, usuarioId: profissional.usuarioId as string });
  }

  // ----------------------------------------------------------------- comissões
  const salao = await obterOuCriarBeneficiario(tx, { nome: "Studio One", tipo: "BARBEARIA", usuarioId: admin.id });
  const proprietaria = await obterOuCriarBeneficiario(tx, {
    nome: admin.nome,
    tipo: "PROPRIETARIO",
    usuarioId: admin.id,
  });

  for (const p of equipe) {
    for (const [tipoItem, percentualBps] of [["SERVICO", p.comissaoServicosBps], ["PRODUTO", 1000]] as const) {
      await aplicarRegraComissao(tx, {
        profissional: p,
        tipoItem,
        item: null,
        percentualBps,
        usuarioId: admin.id,
        agora: inicioOperacao,
      });
    }
  }

  const nomes = new Map([[salao.id, salao.nome], [proprietaria.id, proprietaria.nome]]);
  for (const tipoItem of ["SERVICO", "PRODUTO"] as const) {
    await aplicarRegraDistribuicao(tx, {
      tipoItem,
      parcelas: tipoItem === "SERVICO" ? [{ beneficiarioId: proprietaria.id, percentualBps: 1000 }] : [],
      beneficiarioRestanteId: salao.id,
      nomes,
      observacao: null,
      usuarioId: admin.id,
      agora: inicioOperacao,
    });
  }

  // ------------------------------------------------------------------ clientes
  type Cliente = { id: string; nome: string; desde: string; ocupado: [number, number][]; visitas: number };
  const clientes: Cliente[] = [];
  const usados = new Set<string>([admin.nome, ...EQUIPE.map((p) => p.nome)]);
  const conhecidos = ["Instagram", "Instagram", "Indicação", "Google", "WhatsApp", "Atendimento presencial"];

  for (let indice = 0; indice < 130; indice++) {
    const principal = indice === 0;
    let nome: string = CONTAS_DEMONSTRACAO.cliente.nome;

    while (!principal && (usados.has(nome) || nome === CONTAS_DEMONSTRACAO.cliente.nome)) {
      nome = `${sorteio.item(PRIMEIROS_NOMES)} ${sorteio.item(SOBRENOMES)}`;
    }

    usados.add(nome);

    // Parte já era cliente; o restante chega ao longo do período.
    const desde = somarDias(hoje, principal || indice < 70 ? -DIAS_PASSADOS : -sorteio.inteiro(3, DIAS_PASSADOS));
    const semConta = !principal && sorteio.chance(0.2);
    const origem = sorteio.chance(0.9) ? (origens.get(sorteio.item(conhecidos)) ?? null) : null;
    const { id } = await tx.usuario.create({
      data: {
        nome,
        email: principal ? CONTAS_DEMONSTRACAO.cliente.email : semConta ? null : emailFicticio(nome),
        telefone: `1190000${String(indice + 101).padStart(4, "0")}`,
        senhaHash: principal ? senhaHash : null,
        canalCadastro: principal ? "AUTOCADASTRO" : semConta ? "AGENDAMENTO_ONLINE" : "ADMINISTRADOR",
        cadastradoPorUsuarioId: principal || semConta ? null : admin.id,
        origemAquisicaoId: origem,
        criadoEm: instanteNoFusoBarbearia(desde, "08:00"),
        ...(principal ? aceite : {}),
        ...camposCpfParaArmazenar(cpfFicticio(indice + 1)),
      },
    });
    clientes.push({ id, nome, desde, ocupado: [], visitas: 0 });
  }

  const marina = clientes[0];

  // --------------------------------------------------------------- assinaturas
  const planos: PlanoAssinatura[] = [];
  for (const p of PLANOS) {
    planos.push(
      await tx.planoAssinatura.create({
        data: {
          nome: p.nome,
          descricao: p.descricao,
          precoCentavos: p.preco,
          cortesPorCiclo: p.cortes,
          duracaoMeses: p.meses,
          criadoEm: inicioOperacao,
        },
      }),
    );
  }

  await tx.configuracaoAssinatura.create({ data: { aprovacaoAutomatica: false } });

  type Contrato = { id: string; clienteId: string; inicio: Date; fim: Date; saldo: number };
  const contratos: Contrato[] = [];
  const contratar = async (cliente: Cliente, plano: (typeof planos)[number], diasAtras: number) => {
    const inicio = instanteNoFusoBarbearia(somarDias(hoje, -diasAtras), "10:00");
    const fim = adicionarMeses(inicio, plano.duracaoMeses);

    const { id } = await tx.assinaturaCliente.create({
      data: {
        clienteId: cliente.id,
        planoId: plano.id,
        status: fim < agora ? "EXPIRADA" : "ATIVA",
        inicio,
        vigenciaInicio: inicio,
        vigenciaFim: fim,
        saldoCortes: plano.cortesPorCiclo,
        criadoEm: inicio,
        pagamentos: {
          create: {
            formaPagamento: sorteio.item(["PIX", "CARTAO_CREDITO"] as const),
            valorCentavos: plano.precoCentavos,
            pagoEm: inicio,
            criadoEm: inicio,
          },
        },
      },
    });

    contratos.push({ id, clienteId: cliente.id, inicio, fim, saldo: plano.cortesPorCiclo });
  };

  // Cliente de demonstração: um ciclo encerrado e o atual em andamento.
  await contratar(marina, planos[1], 48);
  await contratar(marina, planos[1], 14);

  for (let i = 1; i <= 9; i++) {
    const plano = planos[i % 3];
    if (i <= 4) await contratar(clientes[i], plano, plano.duracaoMeses * 31 + 10 + i);
    if (i >= 5) await contratar(clientes[i], planos[i % 2], 60 + i * 2);
    if (i !== 4) await contratar(clientes[i], plano, 2 + i * 2);
  }

  for (let i = 0; i <= 11; i++) {
    // Assinantes têm o catálogo liberado; dois pedidos aguardam a administração.
    const pendente = i >= 10;
    const solicitadoEm = new Date(agora.getTime() - (pendente ? i - 9 : 60) * DIA_MS);
    await tx.solicitacaoAssinatura.create({
      data: {
        clienteId: clientes[i].id,
        status: pendente ? "PENDENTE" : "APROVADA",
        solicitadoEm,
        criadoEm: solicitadoEm,
        decididoEm: pendente ? null : solicitadoEm,
        decididoPorUsuarioId: pendente ? null : admin.id,
      },
    });
  }

  // -------------------------------------------------------------------- cupons
  const fimCupons = instanteNoFusoBarbearia(somarDias(hoje, 60), "23:59");
  const bemVinda = await tx.cupom.create({
    data: {
      codigo: "BEMVINDA10",
      descricao: "10% no primeiro atendimento.",
      campanha: "Boas-vindas",
      tipo: "PERCENTUAL",
      percentualDesconto: 10,
      publico: "PRIMEIRO_ATENDIMENTO",
      limitePorCliente: 1,
      inicioEm: inicioOperacao,
      fimEm: fimCupons,
      criadoEm: inicioOperacao,
    },
  });
  await tx.cupom.create({
    data: {
      codigo: "CUIDADO20",
      descricao: "R$ 20,00 em atendimentos a partir de R$ 100,00.",
      campanha: "Cuidado completo",
      tipo: "VALOR_FIXO",
      valorDescontoCentavos: 2000,
      valorMinimoCentavos: 10000,
      limitePorCliente: 1,
      destaque: true,
      inicioEm: inicioOperacao,
      fimEm: fimCupons,
      criadoEm: inicioOperacao,
    },
  });

  // -------------------------------------------------------------------- agenda
  const ocupacao = new Map<string, [number, number][]>(equipe.map((p) => [p.id, []]));
  const livre = (faixas: [number, number][], inicio: number, fim: number) =>
    faixas.every(([a, b]) => fim <= a || inicio >= b);
  const diaAberto = (dias: number, passo: 1 | -1): string => {
    let data = somarDias(hoje, dias);
    while (!FUNCIONAMENTO_POR_DIA[diaSemanaDaData(data)]) data = somarDias(data, passo);
    return data;
  };

  const folga = diaAberto(8, 1);
  const bloqueio = {
    inicio: instanteNoFusoBarbearia(folga, "14:00"),
    fim: instanteNoFusoBarbearia(folga, "18:00"),
  };
  await tx.bloqueioAgenda.create({
    data: { profissionalId: equipe[2].id, ...bloqueio, motivo: "Curso de atualização" },
  });
  ocupacao.get(equipe[2].id)?.push([bloqueio.inicio.getTime(), bloqueio.fim.getTime()]);

  let concluidos = 0;
  let solicitados = 0;

  const agendar = async (dados: {
    cliente: Cliente;
    profissional: (typeof equipe)[number];
    servico: ChaveServico;
    inicio: Date;
    status: StatusAgendamento;
  }): Promise<boolean> => {
    const { cliente, profissional, inicio, status } = dados;
    const servico = servicos.get(dados.servico)!;
    const fim = new Date(inicio.getTime() + servico.minutos * MINUTO_MS);
    const faixa: [number, number] = [inicio.getTime(), fim.getTime()];
    const agenda = ocupacao.get(profissional.id)!;

    if (!livre(agenda, ...faixa) || !livre(cliente.ocupado, ...faixa)) return false;

    agenda.push(faixa);
    cliente.ocupado.push(faixa);

    const concluido = status === "CONCLUIDO";
    const contrato = COBERTOS.includes(dados.servico)
      ? contratos.find((c) => c.clienteId === cliente.id && c.saldo > 0 && c.inicio <= inicio && c.fim >= fim)
      : undefined;
    const usaCupom = concluido && !contrato && cliente.visitas === 0 && cliente !== marina && sorteio.chance(0.35);
    const desconto = usaCupom ? Math.round(servico.preco * 0.1) : 0;
    const valorFinal = servico.preco - desconto;
    const extra = concluido && !usaCupom && !contrato && sorteio.chance(0.08) ? servicos.get("sobrancelhas")! : null;
    const criadoEm = new Date(
      Math.max(
        instanteNoFusoBarbearia(cliente.desde, "08:00").getTime(),
        Math.min(
          inicio.getTime() - sorteio.inteiro(1, 9) * DIA_MS,
          agora.getTime() - sorteio.inteiro(1, 40) * 60 * MINUTO_MS,
        ),
      ),
    );
    const cancelado = status === "CANCELADO_CLIENTE" || status === "CANCELADO_FUNCIONARIO";

    const { id } = await tx.agendamento.create({
      data: {
        clienteId: cliente.id,
        profissionalId: profissional.id,
        servicoId: servico.id,
        inicio,
        fim,
        // O extra é incluído antes da conclusão, como na tela da equipe.
        status: extra ? "CONFIRMADO" : status,
        origem: status === "SOLICITADO" ? "CLIENTE_CONTA" : sorteio.item(["CLIENTE_CONTA", "EQUIPE", "EQUIPE"] as const),
        pretendeUsarAssinatura: Boolean(contrato),
        precoOriginalCentavos: servico.preco,
        descontoCupomCentavos: desconto,
        valorFinalCentavos: valorFinal,
        cupomCodigo: usaCupom ? bemVinda.codigo : null,
        motivoCancelamento: cancelado ? "Imprevisto na data." : null,
        canceladoEm: cancelado ? new Date(inicio.getTime() - DIA_MS) : null,
        criadoEm,
        ...(concluido && !extra
          ? {
              formaPagamento: contrato ? "ASSINATURA" : sorteio.item(PAGAMENTOS),
              valorPagoCentavos: contrato ? 0 : valorFinal,
              pagoEm: fim,
            }
          : {}),
        ...(concluido && contrato
          ? { usoAssinatura: { create: { assinaturaId: contrato.id, criadoEm: fim } } }
          : {}),
        ...(usaCupom
          ? {
              usoCupom: {
                create: {
                  cupomId: bemVinda.id,
                  clienteId: cliente.id,
                  codigoAplicado: bemVinda.codigo,
                  descontoCentavos: desconto,
                  precoOriginalCentavos: servico.preco,
                  valorFinalCentavos: valorFinal,
                  criadoEm,
                },
              },
            }
          : {}),
      },
      select: { id: true },
    });

    if (status === "SOLICITADO") solicitados++;
    if (!concluido) return true;

    if (contrato) contrato.saldo--;

    if (extra) {
      await materializarItemPrincipal(tx, id, admin.id);
      await tx.itemAtendimento.create({
        data: {
          agendamentoId: id,
          servicoId: extra.id,
          profissionalId: profissional.id,
          origem: "EXTRA",
          nomeServico: extra.nome,
          precoUnitarioCentavos: extra.preco,
          duracaoMinutos: extra.minutos,
          custoVariavelCentavos: 400,
          valorFinalCentavos: extra.preco,
          incluidoPorUsuarioId: profissional.usuarioId,
          incluidoEm: inicio,
        },
      });
      await tx.agendamento.update({
        where: { id },
        data: {
          status: "CONCLUIDO",
          formaPagamento: sorteio.item(PAGAMENTOS),
          valorPagoCentavos: valorFinal + extra.preco,
          pagoEm: fim,
        },
      });
      await realocarRecebimentoAtendimento(tx, id);
    }

    await apurarAtendimentoConcluido(tx, { agendamentoId: id, usuarioId: admin.id });
    cliente.visitas++;
    concluidos++;

    return true;
  };

  // Visitas da cliente de demonstração: avulsas, ciclo anterior e ciclo atual.
  const visitasMarina: [dias: number, servico: ChaveServico, hora: string][] = [
    [-88, "corte", "10:00"], [-67, "coloracao", "14:00"], [-46, "hidratacao", "10:00"],
    [-39, "corte", "15:00"], [-32, "hidratacao", "10:00"], [-25, "escova", "15:00"],
    [-11, "corte", "10:00"], [-4, "hidratacao", "15:00"],
  ];
  for (const [dias, servico, hora] of visitasMarina) {
    await agendar({
      cliente: marina,
      profissional: equipe[0],
      servico,
      inicio: instanteNoFusoBarbearia(diaAberto(dias, 1), hora),
      status: "CONCLUIDO",
    });
  }
  await agendar({
    cliente: marina,
    profissional: equipe[0],
    servico: "corte",
    inicio: instanteNoFusoBarbearia(diaAberto(3, 1), "15:00"),
    status: "CONFIRMADO",
  });

  for (let dia = -DIAS_PASSADOS; dia <= DIAS_FUTUROS; dia++) {
    const data = somarDias(hoje, dia);
    const funcionamento = FUNCIONAMENTO_POR_DIA[diaSemanaDaData(data)];

    if (!funcionamento) continue;

    // Movimento crescente no período e agenda futura ainda com horários livres.
    const procura = dia > 0 ? 0.42 - dia * 0.015 : 0.3 + ((dia + DIAS_PASSADOS) / DIAS_PASSADOS) * 0.16;
    const disponiveis = clientes.filter((c) => c !== marina && c.desde <= data);

    for (const profissional of equipe) {
      let minuto = converterHoraParaMinutos(funcionamento.abre);
      const fechamento = converterHoraParaMinutos(funcionamento.fecha);

      while (minuto < fechamento) {
        const chave = sorteio.item(profissional.servicos);
        const duracao = servicos.get(chave)!.minutos;
        const termino = minuto + duracao;

        if (termino > fechamento) break;

        if (minuto < ALMOCO_FIM_MINUTOS && termino > ALMOCO_INICIO_MINUTOS) {
          minuto = ALMOCO_FIM_MINUTOS;
          continue;
        }

        if (sorteio.chance(procura)) {
          const inicio = instanteNoFusoBarbearia(data, formatarMinutosComoHora(minuto));
          const passado = inicio.getTime() + duracao * MINUTO_MS < agora.getTime();
          const acaso = sorteio.inteiro(1, 100);
          const status: StatusAgendamento = passado
            ? acaso <= 90 ? "CONCLUIDO" : acaso <= 94 ? "FALTOU" : acaso <= 98 ? "CANCELADO_CLIENTE" : "CANCELADO_FUNCIONARIO"
            : acaso <= 78 ? "CONFIRMADO" : "SOLICITADO";

          // Assinantes voltam com mais frequência.
          const cliente = sorteio.chance(0.2) ? disponiveis[sorteio.inteiro(0, 8)] : sorteio.item(disponiveis);

          await agendar({ cliente, profissional, servico: chave, inicio, status });
        }

        minuto += Math.ceil(duracao / 30) * 30;
      }
    }
  }

  for (const contrato of contratos) {
    await tx.assinaturaCliente.update({ where: { id: contrato.id }, data: { saldoCortes: contrato.saldo } });
  }

  // -------------------------------------------------------------------- vendas
  let vendas = 0;
  for (let dia = -DIAS_PASSADOS + 2; dia < 0; dia++) {
    const data = somarDias(hoje, dia);
    if (!FUNCIONAMENTO_POR_DIA[diaSemanaDaData(data)] || !sorteio.chance(0.7)) continue;

    const produto = sorteio.item(produtos);
    const profissional = sorteio.item(equipe);
    const quantidade = sorteio.chance(0.2) ? 2 : 1;
    const total = produto.precoCentavos * quantidade;
    const vendidoEm = instanteNoFusoBarbearia(data, sorteio.item(["10:20", "14:40", "17:10"]));
    const venda = await tx.vendaProduto.create({
      data: {
        clienteId: sorteio.item(clientes.filter((c) => c.desde <= data)).id,
        registradoPorUsuarioId: profissional.usuarioId,
        formaPagamento: sorteio.item(PAGAMENTOS),
        subtotalCentavos: total,
        totalCentavos: total,
        vendidoEm,
        criadoEm: vendidoEm,
        chaveIdempotencia: `demo-venda-${data}`,
        itens: {
          create: {
            produtoId: produto.id,
            profissionalId: profissional.id,
            nomeProduto: produto.nome,
            quantidade,
            precoUnitarioCentavos: produto.precoCentavos,
            subtotalCentavos: total,
            totalCentavos: total,
            custoUnitarioCentavos: produto.custoCentavos,
          },
        },
      },
    });
    await apurarVendaProduto(tx, { vendaId: venda.id, usuarioId: profissional.usuarioId });
    vendas++;

    if (vendas === 20) {
      const motivo = "Produto devolvido pelo cliente.";
      await estornarApuracoesVenda(tx, { vendaId: venda.id, motivo });
      await tx.vendaProduto.update({
        where: { id: venda.id },
        data: {
          status: "ESTORNADA",
          canceladoEm: new Date(vendidoEm.getTime() + DIA_MS),
          canceladoPorUsuarioId: admin.id,
          motivoCancelamento: motivo,
        },
      });
    }
  }

  // As funções do sistema registram "agora"; aqui vale a data do movimento.
  await tx.$executeRaw`UPDATE "ApuracaoFinanceira" SET "efetivadoEm" = "dataCompetencia", "calculadoEm" = "dataCompetencia"`;

  // ------------------------------------------------------------------ repasses
  const [ano, mes] = hoje.split("-").map(Number);
  const primeiroDia = (recuo: number) => new Date(Date.UTC(ano, mes - 1 - recuo, 1)).toISOString().slice(0, 10);

  for (const recuo of [2, 1, 0]) {
    const corte = primeiroDia(recuo);
    const ateExclusivo = instanteNoFusoBarbearia(corte, "00:00");
    const pagoEm = instanteNoFusoBarbearia(corte, "11:00");
    if (pagoEm > agora) continue;

    for (const alvo of [...equipe.map((p) => ({ profissionalId: p.id })), { beneficiarioId: proprietaria.id }]) {
      const repasse = await registrarPagamentoRepasse(tx, {
        alvo,
        ateExclusivo,
        formaPagamento: "PIX",
        observacao: "Fechamento do mês anterior.",
        chaveIdempotencia: `demo-repasse-${corte}-${Object.values(alvo)[0]}`,
        usuarioId: admin.id,
      });

      if (repasse.sucesso) {
        await tx.pagamentoRepasse.update({
          where: { id: repasse.pagamento.id },
          data: { pagoEm, criadoEm: pagoEm },
        });
        await tx.lancamentoDistribuicao.updateMany({
          where: { pagamentoId: repasse.pagamento.id },
          data: { pagoEm },
        });
      }
    }
  }

  // ------------------------------------------------------------------ despesas
  let despesas = 0;
  for (const recuo of [3, 2, 1, 0]) {
    for (const [descricao, categoria, valor, dia, origem] of DESPESAS_MENSAIS) {
      const data = `${primeiroDia(recuo).slice(0, 8)}${String(dia).padStart(2, "0")}`;
      if (data > hoje || data < somarDias(hoje, -DIAS_PASSADOS)) continue;

      const quando = instanteNoFusoBarbearia(data, "00:00");
      await tx.despesaFinanceira.create({
        data: {
          descricao,
          valorCentavos: Math.round((valor * sorteio.inteiro(95, 105)) / 100),
          pagoEm: quando,
          competenciaEm: quando,
          categoriaId: categorias.get(categoria)!,
          origemAquisicaoId: origem ? origens.get(origem) : null,
          campanha: origem ? "Novas clientes" : null,
          registradoPorUsuarioId: admin.id,
          criadoEm: quando,
        },
      });
      despesas++;
    }
  }

  // -------------------------------------------------------------- notificações
  for (const usuarioId of [admin.id, equipe[0].usuarioId]) {
    await tx.notificacao.create({
      data: {
        usuarioId,
        titulo: "Solicitações aguardando confirmação",
        mensagem: "Há novos horários solicitados na agenda.",
        link: usuarioId === admin.id ? "/admin/agenda" : "/funcionario/solicitacoes",
      },
    });
  }

  return {
    "Clientes": clientes.length,
    "Profissionais": equipe.length,
    "Serviços": servicos.size,
    "Produtos": produtos.length,
    "Agendamentos": await tx.agendamento.count(),
    "Concluídos": concluidos,
    "Aguardando resposta": solicitados,
    "Assinaturas ativas": contratos.filter((c) => c.fim >= agora).length,
    "Vendas": vendas,
    "Despesas": despesas,
    "Repasses": await tx.pagamentoRepasse.count(),
  };
}
