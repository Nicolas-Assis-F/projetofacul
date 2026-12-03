import { Database, KeyRound, Layers, Server, ShieldCheck, Workflow } from "lucide-react";
import { useDocumentTitle } from "../lib/hooks";

const FEATURES = [
  { icon: Server, title: "API REST", text: "Node.js + Express + TypeScript, organizada em rotas, controllers, services e entidades." },
  { icon: Database, title: "PostgreSQL + TypeORM", text: "Migrations versionadas seguindo o diagrama do banco: situações, usuários, categorias, situações de produto e produtos." },
  { icon: KeyRound, title: "Autenticação", text: "Login com JWT, senhas com hash bcrypt e recuperação de senha por token de uso único (recoverPassword)." },
  { icon: ShieldCheck, title: "Validação", text: "Zod valida corpo e parâmetros; erros claros com status 400, 401, 404, 409 e 422." },
  { icon: Layers, title: "Front-end React", text: "Vite + React + TypeScript, componentes reutilizáveis, rotas, estado com hooks e layout responsivo." },
  { icon: Workflow, title: "Qualidade", text: "Testes automatizados, integração contínua no GitHub Actions e execução com um comando via Docker." },
];

export function About() {
  useDocumentTitle("Sobre");
  return (
    <div className="container page">
      <header className="page__head page__head--center">
        <span className="eyebrow">Programação Web II</span>
        <h1>Sobre o projeto</h1>
        <p className="lead">
          O Baião é um sistema de catálogo de produtos com área administrativa. A API segue o diagrama
          de banco de dados proposto na disciplina e o front-end consome essa API em tempo real.
        </p>
      </header>
      <div className="features">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <article key={title} className="feature">
            <div className="feature__icon"><Icon size={22} /></div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
