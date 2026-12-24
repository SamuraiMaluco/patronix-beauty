/**
 * Modo demonstração — chave única que liga todas as adaptações comerciais.
 *
 * Ativado por `VITE_DEMO_MODE=true`. O Vite grava o valor no build (cliente e
 * servidor); o servidor também lê a variável do processo. Qualquer uma das
 * duas ativa os bloqueios: na dúvida, a demonstração permanece protegida.
 *
 * Sem a variável, nada em `src/lib/demo` ou `src/components/demo` altera o
 * comportamento do sistema: implantações comerciais ficam intactas.
 */
function ligado(valor: unknown): boolean {
  return typeof valor === "string" && valor.trim().toLowerCase() === "true";
}

function valorDoBuild(): unknown {
  // `import.meta.env` não existe fora do Vite (testes e scripts).
  return import.meta.env ? import.meta.env.VITE_DEMO_MODE : undefined;
}

function valorDoProcesso(): unknown {
  return typeof process === "undefined" ? undefined : process.env?.VITE_DEMO_MODE;
}

export function modoDemonstracao(): boolean {
  return ligado(valorDoBuild()) || ligado(valorDoProcesso());
}
