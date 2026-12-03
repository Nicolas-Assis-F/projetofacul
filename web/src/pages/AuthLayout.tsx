import { ReactNode } from "react";
import { Logo } from "../components/Logo";
import { ProductArt } from "../components/ProductArt";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth__aside" aria-hidden>
        <Logo />
        <div className="auth__art">
          <ProductArt category="Eletrônicos" name="fone" size="lg" />
          <ProductArt category="Alimentos" name="cafe" size="lg" />
          <ProductArt category="Esportes" name="bola" size="lg" />
          <ProductArt category="Casa" name="vaso" size="lg" />
        </div>
        <p>Gerencie o catálogo, acompanhe indicadores e mantenha os cadastros em dia.</p>
      </aside>
      <main className="auth__main">
        <div className="auth__card">
          <div className="auth__logo"><Logo /></div>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
