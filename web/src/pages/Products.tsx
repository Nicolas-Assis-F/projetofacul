import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { api, query } from "../lib/api";
import { useCatalogs, useDebounced, useDocumentTitle } from "../lib/hooks";
import type { Paginated, Product } from "../lib/types";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { SearchBar } from "../components/SearchBar";
import { Pagination } from "../components/Pagination";
import { EmptyState } from "../components/EmptyState";

const SORTS = [
  ["recent", "Mais recentes"],
  ["name", "Nome (A–Z)"],
  ["price_asc", "Menor preço"],
  ["price_desc", "Maior preço"],
] as const;

export function Products() {
  useDocumentTitle("Produtos");
  const catalogs = useCatalogs();
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get("q") ?? "");
  const search = useDebounced(term.trim());
  const category = params.get("categoria") ?? "";
  const situation = params.get("situacao") ?? "";
  const sort = params.get("ordem") ?? "recent";
  const page = Number(params.get("pagina") ?? 1) || 1;
  const [result, setResult] = useState<Paginated<Product> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key);
    if (!("pagina" in changes)) next.delete("pagina");
    setParams(next, { replace: true });
  }

  useEffect(() => {
    if ((params.get("q") ?? "") !== search) update({ q: search });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api<Paginated<Product>>(`/products${query({
      search: params.get("q"), categoryId: category, situationId: situation, sort, page, limit: 12,
    })}`)
      .then((r) => { if (active) { setResult(r); setError(""); } })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [params, category, situation, sort, page]);

  const activeFilters = Boolean(params.get("q") || category || situation);

  return (
    <div className="container page">
      <header className="page__head">
        <div>
          <h1>Produtos</h1>
          <p className="muted">{result ? `${result.total} ${result.total === 1 ? "produto encontrado" : "produtos encontrados"}` : "Carregando catálogo..."}</p>
        </div>
      </header>

      <div className="toolbar">
        <SearchBar value={term} onChange={setTerm} placeholder="Buscar por nome ou descrição" />
        <div className="toolbar__filters">
          <SlidersHorizontal size={18} className="muted" aria-hidden />
          <select value={category} onChange={(e) => update({ categoria: e.target.value })} aria-label="Categoria">
            <option value="">Todas as categorias</option>
            {catalogs?.productCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={situation} onChange={(e) => update({ situacao: e.target.value })} aria-label="Situação">
            <option value="">Qualquer situação</option>
            {catalogs?.productSituations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={sort} onChange={(e) => update({ ordem: e.target.value === "recent" ? "" : e.target.value })} aria-label="Ordenar">
            {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      {catalogs && (
        <div className="chips" role="group" aria-label="Filtrar por categoria">
          <button className={`chip ${!category ? "is-active" : ""}`} onClick={() => update({ categoria: "" })}>Todas</button>
          {catalogs.productCategories.map((c) => (
            <button key={c.id} className={`chip ${category === String(c.id) ? "is-active" : ""}`} onClick={() => update({ categoria: String(c.id) })}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      {error ? (
        <div className="alert alert--error">{error}</div>
      ) : loading && !result ? (
        <div className="grid">{Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>
      ) : result && result.data.length === 0 ? (
        <EmptyState
          title="Nenhum produto encontrado"
          text="Tente outro termo de busca ou remova os filtros."
          action={activeFilters && <button className="btn btn--ghost" onClick={() => { setTerm(""); setParams({}, { replace: true }); }}>Limpar filtros</button>}
        />
      ) : (
        <div className={`grid ${loading ? "is-loading" : ""}`}>
          {result?.data.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {result && <Pagination page={result.page} totalPages={result.totalPages} onChange={(p) => { update({ pagina: String(p) }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />}
    </div>
  );
}
