import { ReactNode, useId } from "react";

export function Field({ label, error, hint, children }: {
  label: string; error?: string; hint?: ReactNode; children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {error ? <span className="field__error" role="alert">{error}</span> : hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
