import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <nav className="pagination" aria-label="Paginação">
      <button className="btn btn--ghost btn--icon" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Página anterior">
        <ChevronLeft size={18} />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="pagination__group">
          {i > 0 && p - pages[i - 1] > 1 && <span className="pagination__gap">…</span>}
          <button className={`pagination__page ${p === page ? "is-active" : ""}`} aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)}>
            {p}
          </button>
        </span>
      ))}
      <button className="btn btn--ghost btn--icon" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Próxima página">
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
