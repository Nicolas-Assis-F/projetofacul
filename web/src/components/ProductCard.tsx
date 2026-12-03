import { Link } from "react-router-dom";
import type { Product } from "../lib/types";
import { formatPrice } from "../lib/format";
import { ProductPhoto } from "./ProductPhoto";
import { Badge } from "./Badge";
import { FavoriteButton } from "./FavoriteButton";

export function ProductCard({ product }: { product: Product }) {
  const category = product.productCategory?.name;
  return (
    <Link to={`/produto/${product.slug}`} className="card">
      <div className="card__media">
        <ProductPhoto name={product.name} category={category} slug={product.slug} imageUrl={product.imageUrl} alt="" />
        <FavoriteButton id={product.id} label={product.name} />
      </div>
      <div className="card__body">
        <span className="card__eyebrow">{category}</span>
        <h3 className="card__title">{product.name}</h3>
        {product.description && <p className="card__desc">{product.description}</p>}
        <div className="card__foot">
          <strong className="price">{formatPrice(product.price)}</strong>
          <Badge>{product.productSituation?.name}</Badge>
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden>
      <div className="card__media shimmer" />
      <div className="card__body">
        <span className="line shimmer" style={{ width: "40%" }} />
        <span className="line shimmer" style={{ width: "80%", height: 18 }} />
        <span className="line shimmer" style={{ width: "95%" }} />
        <span className="line shimmer" style={{ width: "30%", height: 18 }} />
      </div>
    </div>
  );
}
