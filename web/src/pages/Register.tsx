import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";
import { useDocumentTitle } from "../lib/hooks";
import { useToast } from "../lib/toast";
import { Field } from "../components/Field";
import { AuthLayout } from "./AuthLayout";

export function Register() {
  useDocumentTitle("Criar conta");
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  if (user && !busy) return <Navigate to="/admin" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.password !== form.confirm) {
      setError(new ApiError(422, "", { confirm: "As senhas não conferem" }));
      return;
    }
    setBusy(true); setError(null);
    try {
      await register(form.name, form.email, form.password);
      toast("Conta criada! Bem-vindo(a).");
      navigate("/admin", { replace: true });
    } catch (e) { setError(e as ApiError); setBusy(false); }
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Cadastre-se para gerenciar o catálogo.">
      <form onSubmit={submit} className="form" noValidate>
        {error?.message && !Object.keys(error.fields).length && <div className="alert alert--error">{error.message}</div>}
        <Field label="Nome" error={error?.fields.name}>
          {(id) => <input id={id} autoComplete="name" value={form.name} onChange={set("name")} required />}
        </Field>
        <Field label="E-mail" error={error?.fields.email}>
          {(id) => <input id={id} type="email" autoComplete="email" value={form.email} onChange={set("email")} required />}
        </Field>
        <Field label="Senha" error={error?.fields.password} hint="Mínimo de 6 caracteres">
          {(id) => <input id={id} type="password" autoComplete="new-password" value={form.password} onChange={set("password")} required />}
        </Field>
        <Field label="Confirmar senha" error={error?.fields.confirm}>
          {(id) => <input id={id} type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} required />}
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? "Criando conta..." : "Criar conta"}</button>
        <p className="muted center">Já tem conta? <Link to="/login" className="link">Entrar</Link></p>
      </form>
    </AuthLayout>
  );
}
