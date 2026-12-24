import assert from "node:assert/strict";
import { it } from "node:test";

import { variaveisAusentes } from "../verificacao-ambiente.server.ts";

it("aponta as chaves obrigatórias que faltam em produção", () => {
  assert.deepEqual(variaveisAusentes({ NODE_ENV: "production", DATABASE_URL: "x" }), [
    "SECURITY_HASH_SECRET",
    "DADOS_PESSOAIS_ENCRYPTION_KEY",
  ]);
});

it("não exige chaves em desenvolvimento", () => {
  assert.deepEqual(variaveisAusentes({ NODE_ENV: "development" }), []);
});
