import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Hash, Tag } from "lucide-react";
import { api, ApiError, query } from "../lib/api";
import { formatDate, formatPrice } from "../lib/format";
import { useDocumentTitle } from "../lib/hooks";
import type { Paginated, Product } from "../lib/types";
import { ProductPhoto } from "../components/ProductPhoto";
import { Badge } from "../components/Badge";
import { FavoriteButton } from "../components/FavoriteButton";
import { ProductCard } from "../components/ProductCard";
import { EmptyState } from "../components/EmptyState";

export function ProductDetail() {
  const { slug = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [error, setError] = useState<ApiError | null>(null);
  useDocumentTitle(product?.name ?? "Produto");

  useEffect(() => {
    setProduct(null); setError(null);
    api<Product>(`/products/slug/${encodeURIComponent(slug)}`)
      .then((p) => {
        setProduct(p);
        return api<Paginated<Product>>(`/products${query({ categoryId: p.productCategoryId, limit: 5 })}`);
      })
      .then((r) => setRelated(r.data.filter((p) => p.slug !== slug).slice(0, 4)))
      .catch(setError);
    window.scrollTo(0, 0);
  }, [slug]);

  if (error) {
    return (
      <div className="container page">
        <EmptyState
          title={error.status === 404 ? "Produto não encontrado" : "Não foi possível carregar o produto"}
          text={error.status === 404 ? "Ele pode ter sido removido ou o link está incorreto." : error.message}
          action={<Link to="/produtos" className="btn btn--primary">Voltar ao catálogo</Link>}
        />
      </div>
    );
  }
  if (!product) return <div className="page-loading"><span className="spinner" /></div>;

  return (
    <div className="container page">
      <Link to="/produtos" className="back"><ArrowLeft size={16} /> Voltar aos produtos</Link>
      <article className="detail">
        <div className="detail__media">
          <ProductPhoto name={product.name} category={product.productCategory?.name} slug={product.slug} imageUrl={product.imageUrl} size="lg" alt={product.name} />
        </div>
        <div className="detail__info">
          <Link to={`/produtos?categoria=${product.productCategoryId}`} className="eyebrow">{product.productCategory?.name}</Link>
          <h1>{product.name}</h1>
          <div className="detail__price">
            <strong className="price price--lg">{formatPrice(product.price)}</strong>
            <Badge>{product.productSituation?.name}</Badge>
          </div>
          <p className="lead">{product.description || "Este produto ainda não possui descrição."}</p>
          <div className="detail__actions">
            <FavoriteButton id={product.id} label={product.name} />
            <span className="muted">Salve nos favoritos para encontrar depois</span>
          </div>
          <dl className="specs">
            <div><dt><Tag size={16} /> Categoria</dt><dd>{product.productCategory?.name}</dd></div>
            <div><dt><Hash size={16} /> Slug</dt><dd><code>{product.slug}</code></dd></div>
            <div><dt><CalendarDays size={16} /> Cadastrado em</dt><dd>{formatDate(product.createdAt)}</dd></div>
            <div><dt><CalendarDays size={16} /> Atualizado em</dt><dd>{formatDate(product.updatedAt)}</dd></div>
          </dl>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section">
          <div className="section__head"><h2>Da mesma categoria</h2></div>
          <div className="grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
