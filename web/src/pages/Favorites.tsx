import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { api } from "../lib/api";
import { useFavorites } from "../lib/favorites";
import { useDocumentTitle } from "../lib/hooks";
import type { Product } from "../lib/types";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { EmptyState } from "../components/EmptyState";

export function Favorites() {
  useDocumentTitle("Favoritos");
  const { ids } = useFavorites();
  const [products, setProducts] = useState<Product[] | null>(null);

  // Busca cada favorito uma vez; ao desfavoritar, apenas filtra a lista local.
  useEffect(() => {
    Promise.all(ids.map((id) => api<Product>(`/products/${id}`).catch(() => null)))
      .then((list) => setProducts(list.filter((p): p is Product => p !== null)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = products?.filter((p) => ids.includes(p.id));

  return (
    <div className="container page">
      <header className="page__head">
        <div>
          <h1>Favoritos</h1>
          <p className="muted">Salvos neste navegador.</p>
        </div>
      </header>
      {!visible ? (
        <div className="grid">{ids.map((id) => <ProductCardSkeleton key={id} />)}</div>
      ) : visible.length === 0 ? (
        <EmptyState icon={<Heart size={28} />} title="Nenhum favorito ainda" text="Toque no coração de um produto para salvá-lo aqui."
          action={<Link to="/produtos" className="btn btn--primary">Explorar produtos</Link>} />
      ) : (
        <div className="grid">{visible.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </div>
  );
}
