/**
 * Travas que impedem os scripts de demonstração de tocar em outro banco.
 * Arquivo puro: testado em src/lib/__tests__/demo-seguranca-banco.test.ts.
 */
export const MARCADOR_BANCO = "patronix-one:banco-de-demonstracao";

const HOSTS_LOCAIS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export type AlvoDemonstracao = { host: string; porta: string; banco: string };

/** Valida ambiente e URL ANTES de abrir qualquer conexão. */
export function validarAlvo(
  ambiente: Record<string, string | undefined>,
): { ok: true; alvo: AlvoDemonstracao } | { ok: false; motivo: string } {
  if (ambiente.VITE_DEMO_MODE?.trim().toLowerCase() !== "true") {
    return { ok: false, motivo: "VITE_DEMO_MODE=true não está definido: este não é o ambiente de demonstração." };
  }

  let url: URL;

  try {
    url = new URL(ambiente.DATABASE_URL?.trim() ?? "");
  } catch {
    return { ok: false, motivo: "DATABASE_URL ausente ou inválida no .env." };
  }

  if (!/^postgres(ql)?:$/.test(url.protocol)) {
    return { ok: false, motivo: "DATABASE_URL precisa apontar para um PostgreSQL." };
  }

  // Parâmetros como ?host= teriam prioridade sobre o endereço validado aqui.
  if (["host", "hostaddr", "port", "dbname"].some((nome) => url.searchParams.has(nome))) {
    return { ok: false, motivo: "DATABASE_URL não pode redefinir host, porta ou banco por parâmetros." };
  }

  if (!HOSTS_LOCAIS.has(url.hostname)) {
    return { ok: false, motivo: `O servidor "${url.hostname}" não é local. Restauração recusada.` };
  }

  const banco = decodeURIComponent(url.pathname.slice(1));

  if (!/^[a-z0-9_-]+$/.test(banco) || !/(^|[_-])demo([_-]|$)/.test(banco)) {
    return { ok: false, motivo: `O banco "${banco}" não é de demonstração (o nome precisa conter "demo", ex.: patronix_demo).` };
  }

  return { ok: true, alvo: { host: url.hostname, porta: url.port || "5432", banco } };
}

/** Decide se o conteúdo encontrado no banco pode ser substituído. */
export function podeSubstituirDados(estado: { marcador: string | null; tabelas: number }): boolean {
  return estado.marcador === MARCADOR_BANCO || estado.tabelas === 0;
}
