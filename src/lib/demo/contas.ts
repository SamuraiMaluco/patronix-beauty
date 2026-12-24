/**
 * Contas de acesso da demonstração (fictícias). A senha é única, definida em
 * DEMO_SENHA no .env local, e nunca aparece no código nem na tela.
 */
export const CONTAS_DEMONSTRACAO = {
  administracao: { nome: "Helena Duarte", email: "admin@studio-one.test", rotulo: "Administração" },
  profissional: { nome: "Camila Nogueira", email: "profissional@studio-one.test", rotulo: "Profissional" },
  cliente: { nome: "Marina Campos", email: "cliente@studio-one.test", rotulo: "Cliente assinante" },
} as const;
