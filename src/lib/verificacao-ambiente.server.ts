import "dotenv/config";

const OBRIGATORIAS_EM_PRODUCAO = [
  "DATABASE_URL",
  "SECURITY_HASH_SECRET",
  "DADOS_PESSOAIS_ENCRYPTION_KEY",
] as const;

export function variaveisAusentes(ambiente: Record<string, string | undefined>): string[] {
  return ambiente.NODE_ENV === "production"
    ? OBRIGATORIAS_EM_PRODUCAO.filter((nome) => !ambiente[nome]?.trim())
    : [];
}

/**
 * Sem estas chaves o login e o cadastro falham em produção. O aviso na
 * inicialização mostra a causa (somente os nomes, nunca os valores).
 */
export function avisarVariaveisAusentes(): void {
  const ausentes = variaveisAusentes(process.env);

  if (ausentes.length > 0) {
    console.error(
      `[Configuração] Variáveis obrigatórias ausentes: ${ausentes.join(", ")}. Login e cadastro não funcionarão. Consulte .env.example.`,
    );
  }
}
