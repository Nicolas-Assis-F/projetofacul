import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, Search, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { useCatalogs, useDocumentTitle } from "../lib/hooks";
import type { Paginated, Product } from "../lib/types";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { ProductArt } from "../components/ProductArt";
import { CATEGORY_IMAGES, HERO_SHOTS, demoProductImage } from "../lib/productImages";

export function Home() {
  useDocumentTitle("Início");
  const catalogs = useCatalogs();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [latest, setLatest] = useState<Product[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Paginated<Product>>("/products?limit=4&sort=recent")
      .then((r) => { setLatest(r.data); setTotal(r.total); })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="eyebrow"><Sparkles size={14} /> Catálogo atualizado em tempo real</span>
            <h1>Produtos bem escolhidos, <em>do jeito certo.</em></h1>
            <p className="lead">
              Explore o catálogo, filtre por categoria e salve seus favoritos.
              Tudo alimentado por uma API REST com PostgreSQL.
            </p>
            <form className="hero__search" onSubmit={(e) => { e.preventDefault(); navigate(`/produtos${term.trim() ? `?q=${encodeURIComponent(term.trim())}` : ""}`); }}>
              <Search size={20} />
              <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="O que você procura? Ex.: café, fone, yoga" aria-label="Buscar produtos" />
              <button className="btn btn--primary">Buscar</button>
            </form>
            <div className="hero__stats">
              <div><strong>{total ?? "—"}</strong><span>produtos</span></div>
              <div><strong>{catalogs?.productCategories.length ?? "—"}</strong><span>categorias</span></div>
              <div><strong><ShieldCheck size={22} /></strong><span>login seguro (JWT)</span></div>
            </div>
          </div>
          <div className="hero__art">
            {HERO_SHOTS.map((shot, index) => (
              <Link key={shot.slug} to={`/produto/${shot.slug}`} className={`hero__tile hero__tile--${["a", "b", "c"][index]}`} aria-label={shot.name}>
                <img src={demoProductImage(shot.slug)} alt="" />
                <span className="hero__caption">{shot.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {catalogs && (
        <section className="container section">
          <div className="section__head">
            <h2>Navegue por categoria</h2>
          </div>
          <div className="categories">
            {catalogs.productCategories.map((c) => (
              <Link key={c.id} to={`/produtos?categoria=${c.id}`} className={CATEGORY_IMAGES[c.name] ? "category" : "category category--plain"}>
                {CATEGORY_IMAGES[c.name]
                  ? <img className="category__photo" src={CATEGORY_IMAGES[c.name]} alt="" />
                  : <ProductArt category={c.name} name={c.name} size="sm" />}
                <span>{c.name}</span>
                <ArrowRight size={16} className="category__arrow" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container section">
        <div className="section__head">
          <h2>Chegaram agora</h2>
          <Link to="/produtos" className="link-arrow">Ver todos <ArrowRight size={16} /></Link>
        </div>
        {error ? (
          <div className="alert alert--error">{error}</div>
        ) : (
          <div className="grid">
            {latest ? latest.map((p) => <ProductCard key={p.id} product={p} />) : Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        )}
      </section>
    </>
  );
}
