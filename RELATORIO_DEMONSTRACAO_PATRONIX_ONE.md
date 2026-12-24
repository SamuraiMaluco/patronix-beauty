# Demonstração comercial da Patronix One: relatório de preparação

**Projeto:** patronix-beauty · **Base:** commit `61bdf6c` com alterações locais, sem commit · **Data:** 24/12/2026

## 1. Parecer

# APTO COM RESSALVAS

O sistema está pronto para demonstração **em ambiente local**. As ressalvas:

1. **Falta a senha do PostgreSQL desta máquina no `.env`.** Toda a validação usou um PostgreSQL 16 temporário e isolado. Os comandos ainda não rodaram no PostgreSQL definitivo.
2. **Falta a validação manual** pela equipe Patronix One, com o roteiro da seção 7.
3. **Não está pronto para publicação online.** As pendências estão na seção 8.

## 2. O que mudou

### Ambiente de demonstração

- Nome fictício **Studio One — Demonstração**, com paleta e assinatura visual da Patronix One. Uma faixa no rodapé informa que o ambiente é demonstrativo.
- Fotos, vídeos e páginas com material do Studio RD foram removidos do projeto. **Continuam no histórico do Git**, que não foi reescrito.
- Banco exclusivo (`patronix_demo`) com dados fictícios: 130 clientes, 4 profissionais, 8 serviços, 6 produtos, 959 agendamentos, 49 vendas, 22 despesas, 15 repasses e 9 assinaturas ativas. As datas acompanham o dia da execução.
- Comandos `demo:preparar` e `demo:restaurar`. Só funcionam com o modo de demonstração ligado, em banco local, com "demo" no nome e marcado como demonstração.
- Tudo depende de `VITE_DEMO_MODE`. Sem essa variável, o sistema volta ao comportamento comercial.

### Correções

| Problema | Correção |
| --- | --- |
| Plano de "30 dias" valia 30 meses | Duração em meses, com limite de 24. Um plano de 1 mês, criado e ativado pela tela, venceu 1 mês depois |
| Painel do cliente não mostrava a assinatura ativa | Assinatura, saldo, pontos e economia vêm do banco |
| "Receita do mês" do painel não somava produtos | Agora coincide com Comissões e repasses |
| Marketing com indicadores inventados e tela "Benefícios" | Removidos |
| Conexões e teste de pagamento | Ocultos na demonstração |
| Funcionário dependia de convite por e-mail | Contas da equipe já vêm criadas; convite oculto na demonstração |
| Aviso "Ativar notificações" não podia ser fechado | Ganhou o botão "Agora não" |

### Proteções

- E-mail, pagamento, webhook, WhatsApp e login com Google ficam bloqueados. Nas telas percorridas, a única conexão externa observada foi ao Google Fonts.
- Os formulários de cadastro e agendamento se preenchem com pessoas fictícias. O servidor recusa dados fora desse padrão.
- Limite de login: 8 erros por conta e 30 tentativas por IP. O login correto agora zera o contador da conta; o limite por IP foi mantido.

### Dependências e código

- `npm audit`: de 32 vulnerabilidades (7 críticas e 12 altas) para **0**, sem `--force`.
- ESLint: **0 erros** e 44 avisos. A regra de formatação do Prettier foi desligada no ESLint, para não reformatar o projeto inteiro.

## 3. Arquivos modificados

| Área | Arquivos |
| --- | --- |
| Demonstração (novos) | `src/lib/demo/`, `src/components/demo/`, `scripts/demo/`, `public/media/patronix/` |
| Outros novos | `src/lib/plano-assinatura.ts`, `src/lib/verificacao-ambiente.server.ts`, 5 arquivos de teste em `src/lib/__tests__/` |
| Servidor | `src/server.ts`; em `src/lib/`: `security`, `password-reset`, `notificacao-agendamento`, `integracoes/`; em `src/lib/api/`: agendamento público, assinatura, autenticação, clientes, conta, convite, dashboard, fidelidade, Google, monitoramento, planos e público |
| Telas | `src/routes/`: raiz, login, cadastro, agendar, esqueci-senha e telas de admin, cliente e funcionário; `src/components/`: assinaturas, auth, clientes, conta, notificações e landing |
| Identidade | `src/lib/estabelecimento.ts`, `src/lib/tema.ts` |
| Configuração | `package.json`, `package-lock.json`, `eslint.config.js`, `tsconfig.json`, `.env.example` |
| Gerados | `src/generated/prisma/`, `src/routeTree.gen.ts` |
| Removidos (27) | Fotos e vídeos do Studio RD, seções da página inicial sem uso, `admin.marketing.tsx`, `cliente.beneficios.tsx` |

O `.env` foi refeito e a versão anterior está em `.env.antigo`. O Git ignora os dois. Lista completa: `git status`.

## 4. Resultado das validações

| Verificação | Resultado |
| --- | --- |
| Testes automatizados | 247 de 247 (222 originais e 25 novos) |
| TypeScript | Sem erros |
| ESLint | 0 erros, 44 avisos |
| Build com e sem modo de demonstração | Concluídos; as páginas públicas da versão comercial não exibem nada da demonstração |
| `npm ci` | Somente simulado (`--dry-run`), sem conflito |
| 36 migrations e dados iniciais em banco novo | Concluídos |
| Coerência dos dados iniciais | 12 verificações, 0 divergências |
| 43 telas em computador e em celular (390 px) | Sem estouro horizontal nem erro de tela |

No console apareceram apenas avisos de requisição cancelada, causados pela troca rápida de página no teste.

### Fluxos testados no navegador, com resultado conferido no banco

| Fluxo | Resultado |
| --- | --- |
| Agendamento de visitante e cancelamento pelo link | Passou |
| Solicitação do cliente com assinatura e com cupom | Passou |
| Confirmação, serviço extra e conclusão com pagamento simulado | Passou: R$ 140,00 recebidos e comissões de 40% geradas |
| Uso da assinatura | Passou: saldo de 2 para 1 ao concluir |
| Criação de plano, ativação de assinatura e cupom | Passou |
| Venda de produto, despesa e repasse de comissão | Passou: saldo pendente do profissional zerado |
| Financeiro e exportação CSV | Passou |
| Remarcação e bloqueio de agenda | Passou |
| Isolamento entre cliente, profissional e administração | Passou |
| Recusa de dados reais no agendamento e no cadastro | Passou |
| 10 logins corretos seguidos; bloqueio por senhas erradas | Passou |
| Webhook de pagamento | Recusado (403) |

### Restauração

Os testes alteraram mais de 20 tabelas. Após `demo:restaurar`, os dados voltaram ao estado inicial e as sessões foram encerradas. Duas restaurações seguidas geraram o mesmo conteúdo; mudaram apenas identificadores internos e horários de registro.

### Não testado

- Pagamentos, e-mails e login com Google reais, bloqueados de propósito.
- Navegadores além do Chromium e aparelhos físicos.
- Uso simultâneo por muitas pessoas.

## 5. Funcionalidades disponíveis

| Perfil | Disponível |
| --- | --- |
| Visitante | Site, agendamento sem conta, cancelamento por link, cadastro |
| Cliente | Agendamentos, assinatura, histórico, cupons, pontos, perfil |
| Profissional | Agenda, solicitações, ajustes, bloqueios, clientes, vendas, próprio financeiro |
| Administração | Visão geral, agenda, equipe, clientes, financeiro, comissões e repasses, produtos, despesas, LTV e CAC, assinaturas, cupons, relatórios, usuários, monitoramento, configurações |

### Contas fictícias

| Perfil | E-mail |
| --- | --- |
| Administração | `admin@studio-one.test` |
| Profissional | `profissional@studio-one.test` |
| Cliente assinante | `cliente@studio-one.test` |

A senha é a mesma para todas e está em `DEMO_SENHA`, no `.env`. A tela de login tem atalhos que preenchem o e-mail.

## 6. Como executar (Windows PowerShell)

### Preencher uma vez

No `.env`, em `DATABASE_URL`, troque `COLOQUE_SUA_SENHA` pela senha do PostgreSQL local. Se ela tiver caracteres como `@`, `#`, `/` ou `:`, gere a versão codificada, trocando o texto entre aspas:

```powershell
[uri]::EscapeDataString('sua senha')
```

As chaves de segurança e a senha da demonstração já foram geradas.

### Primeira execução

```powershell
Set-Location "C:\Users\User\Desktop\Patrick\Patronix\Projetos\patronix-beauty"
npm.cmd ci
npm.cmd run demo:preparar
npm.cmd run build
$env:PORT = "3000"
npm.cmd start
```

Abra <http://localhost:3000>. Para encerrar, use `Ctrl+C`.

O `demo:preparar` cria o banco `patronix_demo`, a estrutura e os dados. Se já houver um banco com esse nome e dados não marcados como demonstração, ele para sem alterar nada.

### Próximas execuções

```powershell
Set-Location "C:\Users\User\Desktop\Patrick\Patronix\Projetos\patronix-beauty"
$env:PORT = "3000"
npm.cmd start
```

### Restaurar o estado inicial

Em outra janela do PowerShell, na pasta do projeto:

```powershell
npm.cmd run demo:restaurar
```

Leva cerca de 10 segundos, apaga tudo o que foi feito na demonstração e exige novo login. **Restaure antes de cada apresentação:** isso também atualiza as datas.

### Repetir as verificações

```powershell
npm.cmd test
npm.cmd run typecheck
npx.cmd eslint src scripts tasks
npm.cmd audit
```

## 7. Roteiro de apresentação (cerca de 15 minutos)

Antes: restaure os dados e abra três janelas separadas (normal, anônima e outro navegador), uma por perfil.

1. **Visitante:** abra o site, escolha serviço, profissional e horário e confirme. Os dados já vêm preenchidos.
2. **Cliente:** mostre a assinatura ativa, o saldo e a economia. Solicite um horário usando a assinatura.
3. **Profissional:** confirme uma solicitação, adicione um serviço extra e conclua com pagamento simulado.
4. **Administração, operação:** visão geral, agenda e remarcação.
5. **Administração, financeiro:** financeiro, comissões e repasses. Registre um repasse e exporte o CSV.
6. **Administração, crescimento:** assinaturas, cupons, relatórios, LTV e CAC.

**Atenção:** no passo 3, conclua um atendimento cujo horário já passou. A "Receita hoje" só soma atendimentos com início anterior ao momento atual.

## 8. Pendências para publicar online

| Pendência | Motivo |
| --- | --- |
| Definir como preparar e restaurar o banco na hospedagem | Por segurança, os comandos só aceitam banco local |
| Hospedar em servidor Node.js contínuo com PostgreSQL próprio | O `vercel.json` atual não é compatível |
| Configurar HTTPS, `APP_URL`, `PUBLIC_APP_URL` e chaves exclusivas | Os valores atuais servem somente ao uso local |
| Conferir o fuso horário do servidor (`America/Sao_Paulo`) | O painel usa o fuso da máquina para "hoje" e "mês" |
| Restringir o acesso ou agendar restaurações | Todos os visitantes compartilham os mesmos dados |
| Decidir sobre as mídias do Studio RD no histórico do Git | Continuam acessíveis a quem tiver o repositório |
| Remover ou atualizar `bun.lock` | Desatualizado em relação ao `package-lock.json` |
| Avaliar 7 cópias `.bak` e `.backup` em `src` | Não versionadas; foram mantidas |
| Atualizar Nitro quando houver versão estável | O projeto usa uma versão beta |
| Rever aviso do driver `pg` sobre consultas simultâneas | Sem efeito hoje; deixará de ser aceito no `pg` 9 |

**Rede local:** o servidor aceita conexões de outros computadores da mesma rede. Em redes públicas, mantenha o Firewall do Windows bloqueando a porta 3000.
