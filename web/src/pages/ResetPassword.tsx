import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useDocumentTitle } from "../lib/hooks";
import { useToast } from "../lib/toast";
import { Field } from "../components/Field";
import { AuthLayout } from "./AuthLayout";

export function ResetPassword() {
  useDocumentTitle("Nova senha");
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password !== confirm) { setError(new ApiError(422, "", { confirm: "As senhas não conferem" })); return; }
    setBusy(true); setError(null);
    try {
      const r = await api<{ message: string }>("/auth/reset-password", { method: "POST", body: { token, password } });
      toast(r.message);
      navigate("/login", { replace: true });
    } catch (e) { setError(e as ApiError); setBusy(false); }
  }

  return (
    <AuthLayout title="Definir nova senha" subtitle="Escolha uma senha com pelo menos 6 caracteres.">
      <form onSubmit={submit} className="form" noValidate>
        {(error?.message && !error.fields.password && !error.fields.confirm) && (
          <div className="alert alert--error">
            {error.fields.token ?? error.message} <Link to="/esqueci-senha" className="link">Gerar novo link</Link>
          </div>
        )}
        <Field label="Nova senha" error={error?.fields.password}>
          {(id) => <input id={id} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />}
        </Field>
        <Field label="Confirmar nova senha" error={error?.fields.confirm}>
          {(id) => <input id={id} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />}
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy || !token}>{busy ? "Salvando..." : "Salvar nova senha"}</button>
      </form>
    </AuthLayout>
  );
}
