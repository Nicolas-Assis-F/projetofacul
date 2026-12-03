import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MailCheck } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { useDocumentTitle } from "../lib/hooks";
import { Field } from "../components/Field";
import { AuthLayout } from "./AuthLayout";

interface ForgotResponse { message: string; resetUrl?: string }

export function ForgotPassword() {
  useDocumentTitle("Recuperar senha");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<ForgotResponse | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(null);
    try { setResult(await api<ForgotResponse>("/auth/forgot-password", { method: "POST", body: { email } })); }
    catch (e) { setError(e as ApiError); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Recuperar senha" subtitle="Informe seu e-mail para gerar um link de redefinição.">
      {result ? (
        <div className="form">
          <div className="alert alert--success"><MailCheck size={18} /><span>{result.message}</span></div>
          {result.resetUrl && (
            <div className="demo-box">
              <p><b>Modo demonstração:</b> o projeto não envia e-mails, então o link de redefinição (válido por 30 minutos) aparece aqui.</p>
              <Link to={result.resetUrl} className="btn btn--primary btn--block">Redefinir minha senha <ArrowRight size={16} /></Link>
            </div>
          )}
          <Link to="/login" className="btn btn--ghost btn--block">Voltar ao login</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="form" noValidate>
          {error && !error.fields.email && <div className="alert alert--error">{error.message}</div>}
          <Field label="E-mail" error={error?.fields.email}>
            {(id) => <input id={id} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />}
          </Field>
          <button className="btn btn--primary btn--block" disabled={busy}>{busy ? "Gerando..." : "Gerar link de recuperação"}</button>
          <p className="muted center"><Link to="/login" className="link">Voltar ao login</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}
