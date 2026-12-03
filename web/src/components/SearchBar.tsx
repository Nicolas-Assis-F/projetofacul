import { Search, X } from "lucide-react";

export function SearchBar({ value, onChange, placeholder = "Buscar..." }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <label className="search">
      <Search size={18} className="search__icon" />
      <input type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-label={placeholder} maxLength={150} />
      {value && (
        <button type="button" className="search__clear" onClick={() => onChange("")} aria-label="Limpar busca">
          <X size={16} />
        </button>
      )}
    </label>
  );
}
