import "dotenv/config";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

import { PrismaClient } from "../../src/generated/prisma/client";
import { semear } from "./dados";
import { MARCADOR_BANCO, podeSubstituirDados, validarAlvo, type AlvoDemonstracao } from "./seguranca";

export class ErroDemonstracao extends Error {}

export function obterAlvo(): AlvoDemonstracao {
  const resultado = validarAlvo(process.env);

  if (!resultado.ok) {
    throw new ErroDemonstracao(resultado.motivo);
  }

  return resultado.alvo;
}

function senhaDemonstracao(): string {
  const senha = process.env.DEMO_SENHA ?? "";

  if (senha.length < 8) {
    throw new ErroDemonstracao("Defina DEMO_SENHA no .env (mínimo de 8 caracteres).");
  }

  return senha;
}

async function conectar(banco?: string): Promise<pg.Client> {
  const url = new URL(process.env.DATABASE_URL as string);

  if (banco) {
    url.pathname = `/${banco}`;
  }

  url.search = "";

  const cliente = new pg.Client({ connectionString: url.toString() });

  await cliente.connect();

  return cliente;
}

async function lerEstado(cliente: pg.Client) {
  const { rows } = await cliente.query<{ marcador: string | null; tabelas: number }>(
    `SELECT shobj_description(d.oid, 'pg_database') AS marcador,
            (SELECT count(*)::int FROM pg_tables WHERE schemaname = 'public') AS tabelas
       FROM pg_database d WHERE d.datname = current_database()`,
  );

  return rows[0];
}

const MENSAGEM_RECUSA =
  "Este banco já tem dados e não foi criado por demo:preparar. Nada foi alterado. Use um banco novo, com outro nome.";

/** Cria o banco (se faltar), aplica as migrations e grava o marcador. */
export async function prepararBanco(alvo: AlvoDemonstracao): Promise<void> {
  const manutencao = await conectar("postgres");

  try {
    const existe = await manutencao.query("SELECT 1 FROM pg_database WHERE datname = $1", [alvo.banco]);

    if (existe.rowCount === 0) {
      // Nome restrito a [a-z0-9_-] por validarAlvo.
      await manutencao.query(`CREATE DATABASE "${alvo.banco}" TEMPLATE template0 ENCODING 'UTF8'`);
      console.log(`Banco "${alvo.banco}" criado.`);
    }
  } finally {
    await manutencao.end();
  }

  const cliente = await conectar();

  try {
    if (!podeSubstituirDados(await lerEstado(cliente))) {
      throw new ErroDemonstracao(MENSAGEM_RECUSA);
    }

    await cliente.query(`COMMENT ON DATABASE "${alvo.banco}" IS '${MARCADOR_BANCO}'`);
  } finally {
    await cliente.end();
  }

  const require = createRequire(import.meta.url);
  const migracao = spawnSync(
    process.execPath,
    [require.resolve("prisma/build/index.js"), "migrate", "deploy"],
    { stdio: "inherit" },
  );

  if (migracao.status !== 0) {
    throw new ErroDemonstracao("As migrations não foram aplicadas. Veja a mensagem acima.");
  }
}

/** Apaga TODOS os dados do banco marcado e grava o estado inicial. */
export async function restaurarDados(alvo: AlvoDemonstracao): Promise<Record<string, number>> {
  const senha = senhaDemonstracao();
  const cliente = await conectar();

  try {
    const estado = await lerEstado(cliente);

    if (estado.marcador !== MARCADOR_BANCO) {
      throw new ErroDemonstracao(`O banco "${alvo.banco}" não está marcado como demonstração. Execute antes: npm run demo:preparar`);
    }
  } finally {
    await cliente.end();
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    // Transação única: se algo falhar, os dados anteriores permanecem.
    return await prisma.$transaction(
      async (tx) => {
        const tabelas = await tx.$queryRaw<{ nome: string }[]>`
          SELECT format('%I.%I', schemaname, tablename) AS nome FROM pg_tables
          WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;

        await tx.$executeRawUnsafe(
          `TRUNCATE TABLE ${tabelas.map((t) => t.nome).join(", ")} RESTART IDENTITY CASCADE`,
        );

        return semear(tx, { senha, agora: new Date() });
      },
      { maxWait: 10_000, timeout: 180_000 },
    );
  } finally {
    await prisma.$disconnect();
  }
}

/** Executa um comando e traduz os erros comuns, sem expor a conexão. */
export async function executar(tarefa: () => Promise<void>): Promise<void> {
  try {
    await tarefa();
  } catch (erro) {
    const codigo = (erro as { code?: string }).code;

    if (erro instanceof ErroDemonstracao) {
      console.error(`\nInterrompido: ${erro.message}`);
    } else if (codigo === "28P01") {
      console.error("\nInterrompido: o PostgreSQL recusou a senha. Corrija a senha em DATABASE_URL, no .env.");
    } else if (codigo === "ECONNREFUSED") {
      console.error("\nInterrompido: o PostgreSQL não respondeu no endereço de DATABASE_URL. O serviço está ligado?");
    } else {
      console.error("\nFalha inesperada. Os dados anteriores foram mantidos.", erro);
    }

    process.exitCode = 1;
  }
}

export function imprimirResumo(resumo: Record<string, number>): void {
  for (const [nome, total] of Object.entries(resumo)) {
    console.log(`  ${nome.padEnd(22)} ${total}`);
  }
}
