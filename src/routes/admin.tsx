import {
  createFileRoute,
  getRouteApi,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import {
  BarChart3,
  BadgePercent,
  Calendar,
  Contact,
  HandCoins,
  LineChart,
  Package,
  ReceiptText,
  CalendarX2,
  Crown,
  DollarSign,
  History,
  LayoutDashboard,
  Activity,
  PlugZap,
  Settings,
  TicketPercent,
  UsersRound,
  UserRound,
} from "lucide-react";
import { NotificadorNativo } from "@/components/notificacoes/NotificadorNativo";
import { DashboardShell } from "@/components/dashboard/Sidebar";
import { modoDemonstracao } from "@/lib/demo/modo";
import { ESTABELECIMENTO } from "@/lib/estabelecimento";

export const Route = createFileRoute("/admin")({
  beforeLoad: ({ context, location }) => {
    const { usuario } = context;

    // Visitante tentando acessar a área administrativa.
    if (!usuario) {
      throw redirect({
        to: "/login",
        search: {
          redirect: location.href,
        },
      });
    }

    // Cliente possui sua própria área.
    if (usuario.papel === "CLIENTE") {
      throw redirect({
        to: "/cliente",
      });
    }

    /*
     * A área operacional do funcionário ainda será criada.
     * Ele não pode acessar faturamento e relatórios administrativos.
     */
    if (usuario.papel === "FUNCIONARIO") {
      throw redirect({
        to: "/",
      });
    }

    // Somente DONO chega até aqui.
    if (usuario.papel !== "DONO") {
      throw redirect({
        to: "/",
      });
    }
  },

  head: () => ({
    meta: [
      {
        title: `Administração · ${ESTABELECIMENTO.nome}`,
      },
    ],
  }),

  component: AdminLayout,
});

const rootRoute = getRouteApi("__root__");

const items = [
  {
    label: "Visão geral",
    grupo: "Operação",
    to: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Monitorar agenda",
    grupo: "Operação",
    to: "/admin/agenda",
    icon: Calendar,
  },
  {
    label: "Ajustes",
    grupo: "Operação",
    to: "/admin/correcoes",
    icon: History,
  },
  {
    label: "Bloqueios",
    grupo: "Operação",
    to: "/admin/bloqueios",
    icon: CalendarX2,
  },
  {
    label: "Equipe",
    grupo: "Operação",
    to: "/admin/equipe",
    icon: UsersRound,
  },
  {
    label: "Clientes",
    grupo: "Operação",
    to: "/admin/clientes",
    icon: Contact,
  },
  {
    label: "Financeiro",
    grupo: "Financeiro",
    to: "/admin/financeiro",
    icon: DollarSign,
  },
  {
    label: "Comissões e repasses",
    grupo: "Financeiro",
    to: "/admin/repasses",
    icon: HandCoins,
  },
  {
    label: "Comissões",
    grupo: "Financeiro",
    to: "/admin/comissoes",
    icon: BadgePercent,
  },
  {
    label: "Produtos e vendas",
    grupo: "Financeiro",
    to: "/admin/produtos",
    icon: Package,
  },
  {
    label: "Despesas",
    grupo: "Financeiro",
    to: "/admin/despesas",
    icon: ReceiptText,
  },
  {
    label: "LTV e CAC",
    grupo: "Financeiro",
    to: "/admin/inteligencia",
    icon: LineChart,
  },
  {
    label: "Assinaturas",
    grupo: "Comercial",
    to: "/admin/assinaturas",
    icon: Crown,
  },
  {
    label: "Comercial",
    grupo: "Comercial",
    to: "/admin/comercial",
    icon: TicketPercent,
  },
  {
    label: "Relatórios",
    grupo: "Comercial",
    to: "/admin/relatorios",
    icon: BarChart3,
  },
  {
    label: "Usuários",
    grupo: "Sistema",
    to: "/admin/usuarios",
    icon: UsersRound,
  },
  {
    label: "Saúde do sistema",
    grupo: "Sistema",
    to: "/admin/monitoramento",
    icon: Activity,
  },
  {
    label: "Conexões",
    grupo: "Sistema",
    to: "/admin/conexoes",
    icon: PlugZap,
  },
  {
    label: "Minha conta",
    grupo: "Sistema",
    to: "/admin/conta",
    icon: UserRound,
  },
  {
    label: "Configurações",
    grupo: "Sistema",
    to: "/admin/configuracoes",
    icon: Settings,
  },

];

// Conexões só configura provedores externos, desativados na demonstração.
const itensDemonstracao = items.filter((item) => item.to !== "/admin/conexoes");

function AdminLayout() {
  const { usuario } = rootRoute.useRouteContext();

  return (
    <DashboardShell
      items={modoDemonstracao() ? itensDemonstracao : items}
      title="Administração"
      user={{
        name: usuario?.nome ?? "Administrador",
        role: "Administrador",
      }}
    >
      <NotificadorNativo />
      <Outlet />
    </DashboardShell>
  );
}