import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Heart, LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "../lib/auth";
import { useFavorites } from "../lib/favorites";

export function Header() {
  const { user } = useAuth();
  const { ids } = useFavorites();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="header">
      <div className="container header__inner">
        <Logo />
        <nav className={`nav ${open ? "nav--open" : ""}`} aria-label="Principal">
          <NavLink to="/" end>Início</NavLink>
          <NavLink to="/produtos">Produtos</NavLink>
          <NavLink to="/favoritos" className="nav__fav">
            <Heart size={16} /> Favoritos {ids.length > 0 && <span className="pill">{ids.length}</span>}
          </NavLink>
          <NavLink to="/sobre">Sobre</NavLink>
          {user ? (
            <Link to="/admin" className="btn btn--primary btn--sm"><LayoutDashboard size={16} /> Painel</Link>
          ) : (
            <Link to="/login" className="btn btn--primary btn--sm"><LogIn size={16} /> Entrar</Link>
          )}
        </nav>
        <button className="btn btn--ghost btn--icon header__toggle" onClick={() => setOpen((v) => !v)} aria-label="Abrir menu" aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
