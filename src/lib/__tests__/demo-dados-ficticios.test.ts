import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { cpfValido } from "../cpf.ts";
import {
  cpfFicticio,
  erroDadosFicticios,
  gerarPessoaFicticia,
  recusarDadosReaisNaDemonstracao,
} from "../demo/dados-ficticios.ts";
import { modoDemonstracao } from "../demo/modo.ts";
import { validarNomeCompleto } from "../nome-pessoa.ts";
import { validarTelefone } from "../telefone.ts";

const original = process.env.VITE_DEMO_MODE;

afterEach(() => {
  if (original === undefined) delete process.env.VITE_DEMO_MODE;
  else process.env.VITE_DEMO_MODE = original;
});

describe("dados fictícios", () => {
  it("toda pessoa gerada passa nas validações do sistema e no padrão fictício", () => {
    for (let i = 0; i < 500; i++) {
      const pessoa = gerarPessoaFicticia();

      assert.ok(cpfValido(pessoa.cpf), pessoa.cpf);
      assert.ok(validarNomeCompleto(pessoa.nome).valido, pessoa.nome);
      assert.ok(validarTelefone(pessoa.telefone).valido, pessoa.telefone);
      assert.equal(erroDadosFicticios(pessoa), null);
    }
  });

  it("CPFs são distintos por sequência", () => {
    assert.equal(new Set(Array.from({ length: 1000 }, (_, i) => cpfFicticio(i + 1))).size, 1000);
  });

  it("recusa qualquer dado fora do padrão", () => {
    assert.ok(erroDadosFicticios({ cpf: "529.982.247-25" }));
    assert.ok(erroDadosFicticios({ email: "alguem@exemplo.com" }));
    assert.ok(erroDadosFicticios({ email: "alguem@x.test.com" }));
    assert.ok(erroDadosFicticios({ telefone: "(11) 98765-4321" }));
    assert.ok(erroDadosFicticios({ nome: "Pessoa Qualquer" }));
  });

  it("só interfere com o modo demonstração ligado", () => {
    delete process.env.VITE_DEMO_MODE;
    assert.equal(modoDemonstracao(), false);
    assert.equal(recusarDadosReaisNaDemonstracao({ cpf: "529.982.247-25" }), null);

    process.env.VITE_DEMO_MODE = "true";
    assert.equal(modoDemonstracao(), true);
    assert.ok(recusarDadosReaisNaDemonstracao({ cpf: "529.982.247-25" }));
  });
});
