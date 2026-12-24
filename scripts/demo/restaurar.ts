import { executar, imprimirResumo, obterAlvo, restaurarDados } from "./banco";

// Volta os dados ao estado inicial. Só funciona em banco marcado como demonstração.
await executar(async () => {
  const alvo = obterAlvo();
  const inicio = Date.now();
  const resumo = await restaurarDados(alvo);

  console.log(`\nDados restaurados em "${alvo.banco}" (${((Date.now() - inicio) / 1000).toFixed(1)}s).`);
  imprimirResumo(resumo);
  console.log("\nAs sessões abertas foram encerradas: entre novamente.");
});
