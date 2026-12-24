import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, it } from "node:test";

import {
  exigirOperacaoExternaPermitida,
  operacaoExternaBloqueada,
} from "../demo/operacao-externa.server.ts";

const raiz = fileURLToPath(new URL("../..", import.meta.url));

function arquivos(filtro: RegExp): { nome: string; texto: string }[] {
  return readdirSync(raiz, { recursive: true, encoding: "utf8" })
    .filter((nome) => filtro.test(nome) && !/generated|__tests__/.test(nome))
    .map((nome) => ({ nome, texto: readFileSync(join(raiz, nome), "utf8") }));
}

const original = process.env.VITE_DEMO_MODE;

afterEach(() => {
  if (original === undefined) delete process.env.VITE_DEMO_MODE;
  else process.env.VITE_DEMO_MODE = original;
});

describe("operações externas na demonstração", () => {
  it("bloqueia somente com o modo ligado", () => {
    delete process.env.VITE_DEMO_MODE;
    assert.equal(operacaoExternaBloqueada("teste"), false);
    assert.doesNotThrow(() => exigirOperacaoExternaPermitida("teste"));

    process.env.VITE_DEMO_MODE = "true";
    assert.equal(operacaoExternaBloqueada("teste"), true);
    assert.throws(() => exigirOperacaoExternaPermitida("teste"), /demonstração/);
  });

  it("todo arquivo que chama um serviço externo consulta o bloqueio", () => {
    const externos = arquivos(/\.ts$/).filter(
      ({ nome, texto }) =>
        nome !== "server.ts" && /\bfetch\(|https\.request\(|new OAuth2Client\(|new Resend\(/.test(texto),
    );

    assert.ok(externos.length >= 6, "a busca deixou de encontrar os módulos externos");

    for (const { nome, texto } of externos) {
      assert.match(texto, /operacao-externa\.server"/, `${nome} chama serviço externo sem bloqueio`);
    }
  });

  it("telas com link de WhatsApp para clientes ou script externo verificam o modo", () => {
    const telas = arquivos(/\.tsx$/).filter(({ texto }) => /https:\/\/(wa\.me|accounts\.google)/.test(texto));

    assert.ok(telas.length >= 3);

    for (const { nome, texto } of telas) {
      assert.match(texto, /modoDemonstracao\(\)/, nome);
    }
  });
});
