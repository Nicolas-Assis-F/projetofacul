import { ReactNode } from "react";
import { Logo } from "../components/Logo";
import { AUTH_SHOTS, demoProductImage } from "../lib/productImages";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth__aside" aria-hidden>
        <Logo />
        <div className="auth__art">
          {AUTH_SHOTS.map((shot) => <img key={shot.slug} className="photo" src={demoProductImage(shot.slug)} alt="" />)}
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
