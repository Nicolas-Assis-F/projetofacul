const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" });

export const formatPrice = (value: number) => currency.format(value);
export const formatDate = (value: string) => date.format(new Date(value));

export function situationTone(name?: string): "ok" | "warn" | "off" {
  const n = (name ?? "").toLowerCase();
  if (n.startsWith("dispon") || n.startsWith("ativo") || n === "active" || n === "available") return "ok";
  if (n.startsWith("esgot") || n.startsWith("aguard") || n.includes("pend") || n.includes("stock")) return "warn";
  return "off";
}
