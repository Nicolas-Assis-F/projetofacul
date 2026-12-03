import { FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { api, ApiError, query } from "../../lib/api";
import { formatPrice } from "../../lib/format";
import { useCatalogs, useDebounced, useDocumentTitle } from "../../lib/hooks";
import { useToast } from "../../lib/toast";
import type { Paginated, Product } from "../../lib/types";
import { SearchBar } from "../../components/SearchBar";
import { Pagination } from "../../components/Pagination";
import { ConfirmDialog, Modal } from "../../components/Modal";
import { Field } from "../../components/Field";
import { Badge } from "../../components/Badge";
import { EmptyState } from "../../components/EmptyState";
import { ProductPhoto } from "../../components/ProductPhoto";

interface FormState {
  name: string; slug: string; description: string; price: string; imageUrl: string; productCategoryId: string; productSituationId: string;
}
const EMPTY: FormState = { name: "", slug: "", description: "", price: "", imageUrl: "", productCategoryId: "", productSituationId: "" };

export function AdminProducts() {
  useDocumentTitle("Produtos · Painel");
  const catalogs = useCatalogs();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState("");
  const search = useDebounced(term.trim());
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<Product> | null>(null);
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<Product | "new" | null>(params.get("novo") ? "new" : null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => setPage(1), [search, category]);
  useEffect(() => {
    api<Paginated<Product>>(`/products${query({ search, categoryId: category, page, limit: 10, sort: "recent" })}`)
      .then(setResult)
      .catch((e) => toast(e.message, "error"));
  }, [search, category, page, reload, toast]);

  useEffect(() => {
    if (editing === "new") setForm(EMPTY);
    else if (editing) setForm({
      name: editing.name, slug: editing.slug, description: editing.description ?? "", price: String(editing.price),
      imageUrl: editing.imageUrl ?? "",
      productCategoryId: String(editing.productCategoryId), productSituationId: String(editing.productSituationId),
    });
    setError(null);
  }, [editing]);

  function close() {
    setEditing(null);
    if (params.get("novo")) setParams({}, { replace: true });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(null);
    const body = {
      name: form.name,
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      description: form.description,
      imageUrl: form.imageUrl.trim(),
      price: form.price === "" ? NaN : Number(form.price.replace(",", ".")),
      productCategoryId: Number(form.productCategoryId) || undefined,
      productSituationId: Number(form.productSituationId) || undefined,
    };
    try {
      if (editing === "new") await api("/products", { method: "POST", body });
      else if (editing) await api(`/products/${editing.id}`, { method: "PUT", body });
      toast(editing === "new" ? "Produto cadastrado" : "Produto atualizado");
      close(); setReload((n) => n + 1);
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 409) err.fields.slug = err.message;
      setError(err);
    } finally { setSaving(false); }
  }

  async function remove() {
    if (!removing) return;
    setDeleting(true);
    try {
      await api(`/products/${removing.id}`, { method: "DELETE" });
      toast("Produto excluído");
      setRemoving(null); setReload((n) => n + 1);
    } catch (e) { toast((e as Error).message, "error"); }
    finally { setDeleting(false); }
  }

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value });
  const fieldError = (name: string) => error?.fields[name];

  return (
    <>
      <header className="admin__head">
        <div>
          <h1>Produtos</h1>
          <p className="muted">{result ? `${result.total} cadastrados` : "Carregando..."}</p>
        </div>
        <button className="btn btn--primary" onClick={() => setEditing("new")}><Plus size={18} /> Novo produto</button>
      </header>

      <div className="toolbar">
        <SearchBar value={term} onChange={setTerm} placeholder="Buscar produto" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria">
          <option value="">Todas as categorias</option>
          {catalogs?.productCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {result && result.data.length === 0 ? (
        <EmptyState title="Nenhum produto encontrado" action={<button className="btn btn--primary" onClick={() => setEditing("new")}>Cadastrar produto</button>} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Produto</th><th>Categoria</th><th>Situação</th><th className="num">Preço</th><th aria-label="Ações" /></tr>
            </thead>
            <tbody>
              {result?.data.map((p) => (
                <tr key={p.id}>
                  <td data-label="Produto">
                    <div className="table__product">
                      <ProductPhoto name={p.name} category={p.productCategory?.name} slug={p.slug} imageUrl={p.imageUrl} size="sm" alt="" />
                      <div><strong>{p.name}</strong><code className="muted">/{p.slug}</code></div>
                    </div>
                  </td>
                  <td data-label="Categoria">{p.productCategory?.name}</td>
                  <td data-label="Situação"><Badge>{p.productSituation?.name}</Badge></td>
                  <td data-label="Preço" className="num">{formatPrice(p.price)}</td>
                  <td className="table__actions">
                    <Link to={`/produto/${p.slug}`} className="btn btn--ghost btn--icon" aria-label={`Ver ${p.name} na loja`} title="Ver na loja"><ExternalLink size={16} /></Link>
                    <button className="btn btn--ghost btn--icon" onClick={() => setEditing(p)} aria-label={`Editar ${p.name}`} title="Editar"><Pencil size={16} /></button>
                    <button className="btn btn--ghost btn--icon btn--danger-ghost" onClick={() => setRemoving(p)} aria-label={`Excluir ${p.name}`} title="Excluir"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {result && <Pagination page={result.page} totalPages={result.totalPages} onChange={setPage} />}

      <Modal open={editing !== null} title={editing === "new" ? "Novo produto" : "Editar produto"} onClose={close}
        footer={<>
          <button className="btn btn--ghost" onClick={close}>Cancelar</button>
          <button className="btn btn--primary" form="product-form" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</button>
        </>}>
        <form id="product-form" className="form" onSubmit={save} noValidate>
          {error && !Object.keys(error.fields).length && <div className="alert alert--error">{error.message}</div>}
          <Field label="Nome" error={fieldError("name")}>
            {(id) => <input id={id} value={form.name} onChange={set("name")} maxLength={255} autoFocus />}
          </Field>
          <div className="form__grid">
            <Field label="Preço (R$)" error={fieldError("price")}>
              {(id) => <input id={id} inputMode="decimal" value={form.price} onChange={set("price")} placeholder="0,00" />}
            </Field>
            <Field label="Slug (URL)" error={fieldError("slug")} hint={editing === "new" ? "Gerado a partir do nome se vazio" : undefined}>
              {(id) => <input id={id} value={form.slug} onChange={set("slug")} placeholder="ex.: cafe-especial" maxLength={255} />}
            </Field>
          </div>
          <div className="form__grid">
            <Field label="Categoria" error={fieldError("productCategoryId")}>
              {(id) => (
                <select id={id} value={form.productCategoryId} onChange={set("productCategoryId")}>
                  <option value="">Selecione</option>
                  {catalogs?.productCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              )}
            </Field>
            <Field label="Situação" error={fieldError("productSituationId")}>
              {(id) => (
                <select id={id} value={form.productSituationId} onChange={set("productSituationId")}>
                  <option value="">Selecione</option>
                  {catalogs?.productSituations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              )}
            </Field>
          </div>
          <Field label="Foto" error={fieldError("imageUrl")} hint="Caminho do site, como /images/products/cafe.jpg, ou um link http(s). Vazio mostra o ícone.">
            {(id) => <input id={id} value={form.imageUrl} onChange={set("imageUrl")} placeholder="/images/products/cafe.jpg" maxLength={500} />}
          </Field>
          {form.imageUrl.trim() && (
            <img className="image-preview" src={form.imageUrl.trim()} alt="" />
          )}
          <Field label="Descrição" error={fieldError("description")}>
            {(id) => <textarea id={id} rows={4} value={form.description} onChange={set("description")} maxLength={5000} />}
          </Field>
        </form>
      </Modal>

      <ConfirmDialog open={removing !== null} title="Excluir produto" busy={deleting} onClose={() => setRemoving(null)} onConfirm={remove}
        message={<>Tem certeza que deseja excluir <b>{removing?.name}</b>? Esta ação não pode ser desfeita.</>} />
    </>
  );
}
