import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";

const KEY = "baiao.favorites";
interface FavoritesValue { ids: number[]; has: (id: number) => boolean; toggle: (id: number) => void }
const FavoritesContext = createContext<FavoritesValue | null>(null);

/** Favoritos guardados no navegador (localStorage). */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
  });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(ids)), [ids]);

  const toggle = useCallback((id: number) => {
    setIds((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }, []);
  const value = useMemo(() => ({ ids, has: (id: number) => ids.includes(id), toggle }), [ids, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites deve ser usado dentro de <FavoritesProvider>");
  return ctx;
}
