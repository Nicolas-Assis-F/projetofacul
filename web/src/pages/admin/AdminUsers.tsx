import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, ApiError, query } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { useAuth } from "../../lib/auth";
import { useCatalogs, useDebounced, useDocumentTitle } from "../../lib/hooks";
import { useToast } from "../../lib/toast";
import type { Paginated, User } from "../../lib/types";
import { SearchBar } from "../../components/SearchBar";
import { Pagination } from "../../components/Pagination";
import { ConfirmDialog, Modal } from "../../components/Modal";
import { Field } from "../../components/Field";
import { Badge } from "../../components/Badge";
import { EmptyState } from "../../components/EmptyState";

interface FormState { name: string; email: string; password: string; situationId: string }
const EMPTY: FormState = { name: "", email: "", password: "", situationId: "" };

export function AdminUsers() {
  useDocumentTitle("Usuários · Painel");
  const { user: me } = useAuth();
  const catalogs = useCatalogs();
  const toast = useToast();
  const [term, setTerm] = useState("");
  const search = useDebounced(term.trim());
  const [situation, setSituation] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<User> | null>(null);
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<User | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => setPage(1), [search, situation]);
  useEffect(() => {
    api<Paginated<User>>(`/users${query({ search, situationId: situation, page, limit: 10 })}`)
      .then(setResult)
      .catch((e) => toast(e.message, "error"));
  }, [search, situation, page, reload, toast]);

  useEffect(() => {
    if (editing === "new") setForm(EMPTY);
    else if (editing) setForm({ name: editing.name, email: editing.email, password: "", situationId: String(editing.situationId) });
    setError(null);
  }, [editing]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(null);
    const body = {
      name: form.name,
      email: form.email,
      situationId: Number(form.situationId) || undefined,
      ...(form.password || editing === "new" ? { password: form.password } : {}),
    };
    try {
      if (editing === "new") await api("/users", { method: "POST", body });
      else if (editing) await api(`/users/${editing.id}`, { method: "PUT", body });
      toast(editing === "new" ? "Usuário cadastrado" : "Usuário atualizado");
      setEditing(null); setReload((n) => n + 1);
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 409) err.fields.email = err.message;
      setError(err);
    } finally { setSaving(false); }
  }

  async function remove() {
    if (!removing) return;
    setDeleting(true);
    try {
      await api(`/users/${removing.id}`, { method: "DELETE" });
      toast("Usuário excluído");
      setRemoving(null); setReload((n) => n + 1);
    } catch (e) { toast((e as Error).message, "error"); }
    finally { setDeleting(false); }
  }

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });
  const fieldError = (name: string) => error?.fields[name];

  return (
    <>
      <header className="admin__head">
        <div>
          <h1>Usuários</h1>
          <p className="muted">{result ? `${result.total} cadastrados` : "Carregando..."}</p>
        </div>
        <button className="btn btn--primary" onClick={() => setEditing("new")}><Plus size={18} /> Novo usuário</button>
      </header>

      <div className="toolbar">
        <SearchBar value={term} onChange={setTerm} placeholder="Buscar por nome ou e-mail" />
        <select value={situation} onChange={(e) => setSituation(e.target.value)} aria-label="Situação">
          <option value="">Todas as situações</option>
          {catalogs?.situations.map((s) => <option key={s.id} value={s.id}>{s.nameSituation}</option>)}
        </select>
      </div>

      {result && result.data.length === 0 ? (
        <EmptyState title="Nenhum usuário encontrado" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Situação</th><th>Cadastro</th><th aria-label="Ações" /></tr></thead>
            <tbody>
              {result?.data.map((u) => (
                <tr key={u.id}>
                  <td data-label="Nome">
                    <div className="table__product">
                      <span className="avatar avatar--sm">{u.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}</span>
                      <strong>{u.name}{u.id === me?.id && <span className="pill pill--soft">você</span>}</strong>
                    </div>
                  </td>
                  <td data-label="E-mail">{u.email}</td>
                  <td data-label="Situação"><Badge>{u.situation?.nameSituation}</Badge></td>
                  <td data-label="Cadastro">{formatDate(u.createdAt)}</td>
                  <td className="table__actions">
                    <button className="btn btn--ghost btn--icon" onClick={() => setEditing(u)} aria-label={`Editar ${u.name}`} title="Editar"><Pencil size={16} /></button>
                    <button className="btn btn--ghost btn--icon btn--danger-ghost" onClick={() => setRemoving(u)} disabled={u.id === me?.id}
                      aria-label={`Excluir ${u.name}`} title={u.id === me?.id ? "Você não pode excluir a si mesmo" : "Excluir"}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pagination page={result.page} totalPages={result.totalPages} onChange={setPage} />}

      <Modal open={editing !== null} title={editing === "new" ? "Novo usuário" : "Editar usuário"} onClose={() => setEditing(null)}
        footer={<>
          <button className="btn btn--ghost" onClick={() => setEditing(null)}>Cancelar</button>
          <button className="btn btn--primary" form="user-form" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</button>
        </>}>
        <form id="user-form" className="form" onSubmit={save} noValidate>
          {error && !Object.keys(error.fields).length && <div className="alert alert--error">{error.message}</div>}
          <Field label="Nome" error={fieldError("name")}>
            {(id) => <input id={id} value={form.name} onChange={set("name")} autoFocus maxLength={255} />}
          </Field>
          <Field label="E-mail" error={fieldError("email")}>
            {(id) => <input id={id} type="email" value={form.email} onChange={set("email")} maxLength={255} />}
          </Field>
          <div className="form__grid">
            <Field label={editing === "new" ? "Senha" : "Nova senha"} error={fieldError("password")}
              hint={editing === "new" ? "Mínimo de 6 caracteres" : "Deixe em branco para manter"}>
              {(id) => <input id={id} type="password" autoComplete="new-password" value={form.password} onChange={set("password")} />}
            </Field>
            <Field label="Situação" error={fieldError("situationId")}>
              {(id) => (
                <select id={id} value={form.situationId} onChange={set("situationId")}>
                  <option value="">Selecione</option>
                  {catalogs?.situations.map((s) => <option key={s.id} value={s.id}>{s.nameSituation}</option>)}
                </select>
              )}
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={removing !== null} title="Excluir usuário" busy={deleting} onClose={() => setRemoving(null)} onConfirm={remove}
        message={<>Tem certeza que deseja excluir <b>{removing?.name}</b>?</>} />
    </>
  );
}
