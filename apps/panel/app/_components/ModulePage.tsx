import Link from "next/link";
import { AppShell } from "./AppShell";
import { modulePages } from "../_lib/product-data";

type ModulePageProps = {
  moduleId: keyof typeof modulePages;
  activeHref: string;
};

export function ModulePage({ moduleId, activeHref }: ModulePageProps) {
  const module = modulePages[moduleId];

  return (
    <AppShell
      activeHref={activeHref}
      title={module.title}
      subtitle={module.subtitle}
      actions={
        <>
          <Link className="button" href="/logs">
            {module.secondaryAction}
          </Link>
          <Link className="button primary" href={`${activeHref}?action=new`}>
            {module.primaryAction}
          </Link>
        </>
      }
    >
      <div className="metrics compact">
        {module.cards.map((card) => (
          <article className="metric" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <p>{card.detail}</p>
          </article>
        ))}
      </div>

      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Workflow</h2>
            <span className="status info">Planned API</span>
          </div>
          <div className="feature-grid">
            {module.checklist.map((item) => (
              <div className="feature" key={item}>
                <strong>{item}</strong>
                <span>Route ready. Backend operation module comes next.</span>
              </div>
            ))}
          </div>
        </section>

        <aside className="panel">
          <div className="panel-head">
            <h2>Next Backend Step</h2>
          </div>
          <p className="copy">
            This page is now connected to the real app route. The next layer is
            the database table, server action, and agent command that make the
            operation execute on a VPS.
          </p>
          <div className="command-box">
            <code>panel → API → agent → Linux service</code>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
