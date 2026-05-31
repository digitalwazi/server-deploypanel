import Link from "next/link";
import { navGroups } from "../_lib/product-data";

type AppShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  activeHref: string;
  actions?: React.ReactNode;
};

export function AppShell({
  children,
  title,
  subtitle,
  activeHref,
  actions
}: AppShellProps) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link className="brand" href="/">
          <span className="brand-mark">DP</span>
          <span>DeployPanel</span>
        </Link>

        <nav className="nav" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div key={group.title}>
              <small>{group.title}</small>
              {group.items.map((item) => (
                <Link
                  className={item.href === activeHref ? "active" : undefined}
                  href={item.href}
                  key={item.href}
                >
                  <span aria-hidden="true">□</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {actions ? <div className="actions">{actions}</div> : null}
        </header>

        <section className="content">{children}</section>
      </main>
    </div>
  );
}
