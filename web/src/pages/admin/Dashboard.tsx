import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Package, Receipt, Users } from "lucide-react";
import { api } from "../../lib/api";
import { formatPrice, situationTone } from "../../lib/format";
import { useAuth } from "../../lib/auth";
import { useDocumentTitle } from "../../lib/hooks";
import type { Stats } from "../../lib/types";

export function Dashboard() {
  useDocumentTitle("Painel");
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api<Stats>("/stats").then(setStats).catch((e) => setError(e.message)); }, []);

  const maxCategory = Math.max(1, ...(stats?.byCategory.map((c) => c.total) ?? [1]));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <>
      <header className="admin__head">
        <div>
          <h1>{greeting}, {user?.name.split(" ")[0]}</h1>
          <p className="muted">Resumo do catálogo e dos cadastros.</p>
        </div>
        <Link to="/admin/produtos?novo=1" className="btn btn--primary">Novo produto</Link>
      </header>
      {error && <div className="alert alert--error">{error}</div>}

      <div className="kpis">
        <article className="kpi"><span className="kpi__icon"><Package size={20} /></span><span className="kpi__label">Produtos</span><strong>{stats?.products ?? "—"}</strong></article>
        <article className="kpi"><span className="kpi__icon"><Users size={20} /></span><span className="kpi__label">Usuários</span><strong>{stats?.users ?? "—"}</strong></article>
        <article className="kpi"><span className="kpi__icon"><Receipt size={20} /></span><span className="kpi__label">Preço médio</span><strong>{stats ? formatPrice(stats.averagePrice) : "—"}</strong></article>
      </div>

      <div className="panels">
        <section className="panel">
          <h2>Produtos por categoria</h2>
          <ul className="bars">
            {stats?.byCategory.map((c) => (
              <li key={c.id}>
                <span className="bars__label">{c.name}</span>
                <span className="bars__track"><span className="bars__fill" style={{ width: `${(c.total / maxCategory) * 100}%` }} /></span>
                <span className="bars__value">{c.total}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2>Situação dos produtos</h2>
          <ul className="statuses">
            {stats?.bySituation.map((s) => (
              <li key={s.id}>
                <span className={`dot dot--${situationTone(s.name)}`} />
                <span>{s.name}</span>
                <strong>{s.total}</strong>
              </li>
            ))}
          </ul>
          <Link to="/admin/produtos" className="link-arrow">Gerenciar produtos <ArrowRight size={16} /></Link>
        </section>
      </div>
    </>
  );
}
