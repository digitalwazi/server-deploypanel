import Link from "next/link";
import { clientLoginAction } from "./actions";

type ClientLoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ClientLoginPage({ searchParams }: ClientLoginPageProps) {
  const params = await searchParams;

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">DP</span>
          <span>DeployPanel</span>
        </Link>
        <h1>Client Login</h1>
        <p>Access your websites, databases, deployments, backups, and invoices.</p>
        {params.error ? <div className="auth-error">Invalid client login.</div> : null}
        <form action={clientLoginAction} className="auth-form">
          <label>
            Email
            <input name="email" placeholder="client@example.com" type="email" />
          </label>
          <label>
            Password
            <input name="password" placeholder="Password" type="password" />
          </label>
          <button className="button primary" type="submit">
            Sign In
          </button>
        </form>
      </section>
    </main>
  );
}
