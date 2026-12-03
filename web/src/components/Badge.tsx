import { situationTone } from "../lib/format";

export function Badge({ children }: { children?: string }) {
  if (!children) return null;
  return <span className={`badge badge--${situationTone(children)}`}>{children}</span>;
}
