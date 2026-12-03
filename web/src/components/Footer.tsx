import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <Logo />
          <p className="muted">Catálogo de produtos com API REST em Node.js, TypeScript, TypeORM e PostgreSQL.</p>
        </div>
        <nav className="footer__links" aria-label="Rodapé">
          <Link to="/produtos">Produtos</Link>
          <Link to="/sobre">Sobre o projeto</Link>
          <Link to="/login">Área administrativa</Link>
          <a href="/api" target="_blank" rel="noreferrer">API</a>
        </nav>
      </div>
      <div className="container footer__base muted">
        Programação Web II · Centro Universitário Alfredo Nasser · {new Date().getFullYear()}
      </div>
    </footer>
  );
}
