import { useEffect, useState } from "react";
import { api } from "./api";
import type { Catalogs } from "./types";

export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

let catalogsCache: Promise<Catalogs> | null = null;
/** Situações e categorias (carregadas uma vez por sessão). */
export function useCatalogs(): Catalogs | null {
  const [data, setData] = useState<Catalogs | null>(null);
  useEffect(() => {
    catalogsCache ??= api<Catalogs>("/catalogs").catch((error) => { catalogsCache = null; throw error; });
    catalogsCache.then(setData).catch(() => setData(null));
  }, []);
  return data;
}

export function useDocumentTitle(title: string) {
  useEffect(() => { document.title = `${title} · Baião`; }, [title]);
}
