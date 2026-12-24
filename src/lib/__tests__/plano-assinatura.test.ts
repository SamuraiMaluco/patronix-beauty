import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  adicionarMeses,
  calcularEconomiaAssinatura,
  DURACAO_PLANO_MESES_MAXIMA,
  rotuloDuracao,
} from "../plano-assinatura.ts";

const ler = (caminho: string) => readFileSync(new URL(`../../${caminho}`, import.meta.url), "utf8");

describe("duração dos planos", () => {
  it("plano de 1 mês vence no mês seguinte, não 30 meses depois", () => {
    const fim = adicionarMeses(new Date(2026, 11, 24, 10, 0), 1);

    assert.deepEqual([fim.getFullYear(), fim.getMonth(), fim.getDate()], [2027, 0, 24]);
  });

  it("ajusta para o último dia quando o mês é mais curto", () => {
    assert.equal(adicionarMeses(new Date(2027, 0, 31), 1).getDate(), 28);
    assert.equal(adicionarMeses(new Date(2028, 0, 31), 1).getDate(), 29);
  });

  it("não altera a data recebida e nunca soma menos de 1 mês", () => {
    const inicio = new Date(2026, 5, 10);

    assert.equal(adicionarMeses(inicio, 0).getMonth(), 6);
    assert.equal(inicio.getMonth(), 5);
  });

  it("formulário começa em 1 mês e fala em meses", () => {
    const tela = ler("routes/admin.assinaturas.tsx");

    assert.match(tela, /\[duracaoMeses, setDuracaoMeses\] = useState\("1"\)/);
    assert.match(tela, /Duração \(meses\)/);
  });

  it("criação e edição usam o mesmo limite e nada lê a coluna legada em dias", () => {
    assert.equal(DURACAO_PLANO_MESES_MAXIMA, 24);

    for (const arquivo of [
      "lib/api/assinatura.functions.ts",
      "lib/api/planos-recorrencia-admin.functions.ts",
    ]) {
      assert.match(ler(arquivo), /DURACAO_PLANO_MESES_MAXIMA/);
      assert.doesNotMatch(ler(arquivo), /max\(365/);
    }

    for (const arquivo of [
      "lib/api/publico.functions.ts",
      "components/site/landing/PlansSection.tsx",
    ]) {
      assert.doesNotMatch(ler(arquivo), /duracaoDias/);
    }
  });

  it("rótulo no singular e no plural", () => {
    assert.equal(rotuloDuracao(1), "1 mês");
    assert.equal(rotuloDuracao(3), "3 meses");
  });
});

describe("economia com assinatura", () => {
  const plano = { precoCentavos: 32000, cortesPorCiclo: 4 };

  it("compara o preço avulso ao custo proporcional do pacote", () => {
    const usos = [
      { quantidadeCortes: 1, precoServicoCentavos: 12000, plano },
      { quantidadeCortes: 1, precoServicoCentavos: 11000, plano },
    ];

    assert.equal(calcularEconomiaAssinatura(usos), 7000);
  });

  it("sem uso não há economia e o valor nunca é negativo", () => {
    assert.equal(calcularEconomiaAssinatura([]), 0);
    assert.equal(
      calcularEconomiaAssinatura([{ quantidadeCortes: 1, precoServicoCentavos: 4500, plano }]),
      0,
    );
  });
});

describe("painel do cliente", () => {
  it("não tem indicadores fixos: tudo vem do banco", () => {
    const tela = ler("routes/cliente.index.tsx");

    assert.match(tela, /listarMinhasAssinaturasAtivas/);
    assert.match(tela, /clienteBuscarFidelidade/);
    assert.match(tela, /clienteEconomiaAssinaturas/);
    assert.doesNotMatch(tela, /value: "(0|R\$ 0,00)"/);
  });
});
