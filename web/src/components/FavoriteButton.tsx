import { Heart } from "lucide-react";
import { useFavorites } from "../lib/favorites";

export function FavoriteButton({ id, label }: { id: number; label: string }) {
  const { has, toggle } = useFavorites();
  const active = has(id);
  return (
    <button
      type="button"
      className={`fav ${active ? "fav--on" : ""}`}
      aria-pressed={active}
      aria-label={active ? `Remover ${label} dos favoritos` : `Adicionar ${label} aos favoritos`}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggle(id); }}
    >
      <Heart size={18} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
