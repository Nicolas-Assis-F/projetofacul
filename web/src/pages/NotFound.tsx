import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { useDocumentTitle } from "../lib/hooks";

export function NotFound() {
  useDocumentTitle("Página não encontrada");
  return (
    <div className="container page">
      <EmptyState icon={<Compass size={28} />} title="Página não encontrada" text="O endereço acessado não existe."
        action={<Link to="/" className="btn btn--primary">Ir para o início</Link>} />
    </div>
  );
}
