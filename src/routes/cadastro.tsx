import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { CampoCpf } from "@/components/clientes/CampoCpf";
import { formatarCpf, validarCpf } from "@/lib/cpf";
import { cadastrarCliente } from "../lib/api/auth.functions";
import { listarOrigensAquisicaoAtivas } from "../lib/api/clientes.functions";
import { ESTABELECIMENTO } from "@/lib/estabelecimento";
import { AuthLayout } from "@/components/marca/AuthLayout";
import { AvisoDadosFicticios } from "@/components/demo/AvisoDadosFicticios";
import type { PessoaFicticia } from "@/lib/demo/dados-ficticios";
import { modoDemonstracao } from "@/lib/demo/modo";

export const Route = createFileRoute("/cadastro")({
  component: CadastroPage,
});

function CadastroPage() {
  const cadastrar = useServerFn(cadastrarCliente);
  const listarOrigens = useServerFn(listarOrigensAquisicaoAtivas);

  // Preenchida somente na demonstração; fora dela os campos são digitados.
  const [pessoa, setPessoa] = useState<PessoaFicticia | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [cpf, setCpf] = useState("");
  const [erroCpf, setErroCpf] = useState("");
  const [origens, setOrigens] = useState<{ id: string; nome: string }[]>([]);

  useEffect(() => {
    // Opcional: se falhar, o campo apenas não aparece.
    listarOrigens()
      .then(setOrigens)
      .catch(() => setOrigens([]));
  }, [listarOrigens]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMensagem("");
    setSucesso(false);

    const validacaoCpf = validarCpf(cpf);

    if (!validacaoCpf.valido) {
      setErroCpf(validacaoCpf.mensagem);
      return;
    }

    setErroCpf("");
    setCarregando(true);

    const formulario = event.currentTarget;
    const formData = new FormData(formulario);

    try {
      const resultado = await cadastrar({
        data: {
          nome: String(formData.get("nome") ?? ""),
          email: String(formData.get("email") ?? ""),
          telefone: String(formData.get("telefone") ?? ""),
          senha: String(formData.get("senha") ?? ""),
          cpf,
          origemAquisicaoId: String(formData.get("origemAquisicaoId") ?? ""),
          aceitarTermos: formData.get("aceitarTermos") === "on",
        },
      });

      setMensagem(resultado.mensagem);
      setSucesso(resultado.sucesso);

      if (resultado.sucesso) {
        formulario.reset();

        // Na demonstração os dados fictícios ficam visíveis para o login.
        if (!modoDemonstracao()) {
          setCpf("");
        }
      }
    } catch (error) {
      console.error(error);
      setMensagem("Não foi possível realizar o cadastro.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthLayout>
      <section className="w-full max-w-md rounded-[1.5rem] border border-border bg-card p-6 shadow-premium sm:p-8">
        <h1 className="font-display text-4xl font-semibold">Criar conta</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Cadastre-se para agendar seus atendimentos.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <AvisoDadosFicticios
            vazio={!pessoa}
            aoPreencher={(nova) => {
              setPessoa(nova);
              setCpf(formatarCpf(nova.cpf));
              setErroCpf("");
              setMensagem("");
              setSucesso(false);
            }}
          />

          <div>
            <label htmlFor="nome" className="text-sm font-medium">
              Nome
            </label>

            <input
              id="nome"
              name="nome"
              type="text"
              required
              minLength={3}
              key={`nome-${pessoa?.cpf}`}
              defaultValue={pessoa?.nome}
              readOnly={modoDemonstracao()}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium">
              E-mail
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              key={`email-${pessoa?.cpf}`}
              defaultValue={pessoa?.email}
              readOnly={modoDemonstracao()}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="telefone" className="text-sm font-medium">
              Telefone
            </label>

            <input
              id="telefone"
              name="telefone"
              type="tel"
              key={`telefone-${pessoa?.cpf}`}
              defaultValue={pessoa?.telefone}
              readOnly={modoDemonstracao()}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2"
            />
          </div>

          <CampoCpf
            value={cpf}
            onChange={(valor) => {
              setCpf(valor);
              setErroCpf("");
            }}
            erroExterno={erroCpf}
          />

          {origens.length > 0 && (
            <div>
              <label htmlFor="origemAquisicaoId" className="text-sm font-medium">
                Como conheceu o {ESTABELECIMENTO.nome}? (opcional)
              </label>

              <select
                id="origemAquisicaoId"
                name="origemAquisicaoId"
                defaultValue=""
                className="mt-1 w-full rounded-md border bg-background px-3 py-2"
              >
                <option value="">Prefiro não informar</option>
                {origens.map((origem) => (
                  <option key={origem.id} value={origem.id}>
                    {origem.nome}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="senha" className="text-sm font-medium">
              Senha
            </label>

            <input
              id="senha"
              name="senha"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="mt-1 w-full rounded-md border bg-background px-3 py-2"
            />
          </div>

          <label className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
            <input
              name="aceitarTermos"
              type="checkbox"
              required
              className="mt-1 h-4 w-4 shrink-0 rounded border-input accent-primary"
            />

            <span>
              Li e aceito os{" "}
              <Link
                to="/termos"
                target="_blank"
                className="font-medium text-foreground underline"
              >
                Termos de Uso
              </Link>
              . Consulte também nossa{" "}
              <Link
                to="/privacidade"
                target="_blank"
                className="font-medium text-foreground underline"
              >
                Política de Privacidade
              </Link>{" "}
              e{" "}
              <Link
                to="/cookies"
                target="_blank"
                className="font-medium text-foreground underline"
              >
                Política de Cookies
              </Link>
              .
            </span>
          </label>
          {mensagem && (
            <p
              role={sucesso ? "status" : "alert"}
              className={
                sucesso
                  ? "text-sm text-success"
                  : "text-sm text-destructive"
              }
            >
              {mensagem}
              {!sucesso && mensagem.includes("Esqueci minha senha") && (
                <>
                  {" "}
                  <Link to="/esqueci-senha" className="font-medium underline">
                    Recuperar acesso
                  </Link>
                </>
              )}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50"
          >
            {carregando ? "Cadastrando..." : "Criar conta"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm">
          Já possui uma conta?{" "}
          <Link
          to ="/login"
          search = {{ redirect: undefined}}
          className="font-medium underline">
            Entrar na minha conta
          </Link>
        </p>
      </section>
    </AuthLayout>
  );
}