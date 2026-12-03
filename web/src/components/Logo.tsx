import { Link } from "react-router-dom";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="logo" aria-label="Baião — página inicial">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--ink)" />
        <circle cx="16" cy="16" r="7.5" fill="var(--accent)" />
        <circle cx="16" cy="16" r="2.6" fill="var(--ink)" />
      </svg>
      <span>Baião</span>
    </Link>
  );
}
