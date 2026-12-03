import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ExternalLink, LayoutDashboard, LogOut, Package, Users } from "lucide-react";
import { Logo } from "../../components/Logo";
import { useAuth } from "../../lib/auth";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="admin">
      <aside className="admin__side">
        <Logo to="/admin" />
        <nav className="admin__nav" aria-label="Painel">
          <NavLink to="/admin" end title="Visão geral" aria-label="Visão geral"><LayoutDashboard size={18} /> <span>Visão geral</span></NavLink>
          <NavLink to="/admin/produtos" title="Produtos" aria-label="Produtos"><Package size={18} /> <span>Produtos</span></NavLink>
          <NavLink to="/admin/usuarios" title="Usuários" aria-label="Usuários"><Users size={18} /> <span>Usuários</span></NavLink>
          <NavLink to="/" className="admin__site" title="Ver loja" aria-label="Ver loja"><ExternalLink size={18} /> <span>Ver loja</span></NavLink>
        </nav>
        <div className="admin__user">
          <span className="avatar">{initials}</span>
          <div className="admin__who">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
          <button className="btn btn--ghost btn--icon" aria-label="Sair" title="Sair" onClick={() => { logout(); navigate("/"); }}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="admin__main">
        <Outlet />
      </main>
    </div>
  );
}
