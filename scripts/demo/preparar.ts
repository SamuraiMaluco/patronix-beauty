import { executar, imprimirResumo, obterAlvo, prepararBanco, restaurarDados } from "./banco";

// Primeira execução: cria o banco, aplica as migrations e grava os dados fictícios.
await executar(async () => {
  const alvo = obterAlvo();

  await prepararBanco(alvo);

  const resumo = await restaurarDados(alvo);

  console.log(`\nDemonstração pronta em "${alvo.banco}" (${alvo.host}:${alvo.porta}).`);
  imprimirResumo(resumo);
});
