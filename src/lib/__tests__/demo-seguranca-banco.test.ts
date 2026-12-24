import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  MARCADOR_BANCO,
  podeSubstituirDados,
  validarAlvo,
} from "../../../scripts/demo/seguranca.ts";

const tentar = (url: string | undefined, modo = "true") =>
  validarAlvo({ VITE_DEMO_MODE: modo, DATABASE_URL: url }).ok;

describe("travas da restauração", () => {
  it("aceita banco local de demonstração", () => {
    assert.equal(tentar("postgresql://u:s@localhost:5432/patronix_demo"), true);
    assert.equal(tentar("postgresql://u:s@127.0.0.1:5433/demo?schema=public"), true);
  });

  it("recusa sem o modo demonstração", () => {
    assert.equal(tentar("postgresql://u:s@localhost:5432/patronix_demo", ""), false);
  });

  it("recusa servidor remoto, mesmo com nome de demonstração", () => {
    assert.equal(tentar("postgresql://u:s@banco.exemplo.com:5432/patronix_demo"), false);
    assert.equal(tentar("postgresql://u:s@localhost:5432/patronix_demo?host=banco.exemplo.com"), false);
  });

  it("recusa banco comum e nomes parecidos", () => {
    for (const nome of ["patronix-beauty", "postgres", "democracia", "producao", ""]) {
      assert.equal(tentar(`postgresql://u:s@localhost:5432/${nome}`), false, nome);
    }
  });

  it("recusa URL ausente, inválida ou de outro banco", () => {
    assert.equal(tentar(undefined), false);
    assert.equal(tentar("texto"), false);
    assert.equal(tentar("mysql://u:s@localhost/patronix_demo"), false);
  });

  it("o motivo da recusa nunca revela a senha", () => {
    const resultado = validarAlvo({
      VITE_DEMO_MODE: "true",
      DATABASE_URL: "postgresql://u:segredo123@remoto.exemplo.com/patronix_demo",
    });

    assert.ok(!resultado.ok && !resultado.motivo.includes("segredo123"));
  });

  it("só substitui banco vazio ou marcado", () => {
    assert.equal(podeSubstituirDados({ marcador: null, tabelas: 0 }), true);
    assert.equal(podeSubstituirDados({ marcador: MARCADOR_BANCO, tabelas: 40 }), true);
    assert.equal(podeSubstituirDados({ marcador: null, tabelas: 40 }), false);
    assert.equal(podeSubstituirDados({ marcador: "outro", tabelas: 40 }), false);
  });
});
