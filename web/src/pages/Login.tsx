import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Info } from "lucide-react";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";
import { useDocumentTitle } from "../lib/hooks";
import { Field } from "../components/Field";
import { AuthLayout } from "./AuthLayout";

export function Login() {
  useDocumentTitle("Entrar");
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(null);
    try { await login(email, password); navigate(from, { replace: true }); }
    catch (e) { setError(e as ApiError); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Entrar" subtitle="Acesse o painel administrativo.">
      <div className="alert alert--info">
        <Info size={18} />
        <span>Acesso de demonstração: <b>admin@baiao.com</b> / <b>admin123</b>{" "}
          <button type="button" className="link" onClick={() => { setEmail("admin@baiao.com"); setPassword("admin123"); }}>preencher</button>
        </span>
      </div>
      <form onSubmit={submit} className="form" noValidate>
        {error && !Object.keys(error.fields).length && <div className="alert alert--error">{error.message}</div>}
        <Field label="E-mail" error={error?.fields.email}>
          {(id) => <input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Senha" error={error?.fields.password}>
          {(id) => (
            <div className="input-group">
              <input id={id} type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="input-group__btn" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar senha" : "Mostrar senha"}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          )}
        </Field>
        <div className="form__row">
          <Link to="/esqueci-senha" className="link">Esqueci minha senha</Link>
        </div>
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? "Entrando..." : "Entrar"}</button>
        <p className="muted center">Não tem conta? <Link to="/cadastro" className="link">Cadastre-se</Link></p>
      </form>
    </AuthLayout>
  );
}
