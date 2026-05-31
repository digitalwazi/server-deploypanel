import Link from "next/link";
import { loginAction } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">DP</span>
          <span>DeployPanel</span>
        </Link>

        <h1>Owner Login</h1>
        <p>
          Sign in to manage customers, licenses, releases, and installer access.
        </p>

        {params.error ? (
          <div className="auth-error">Invalid owner email or password.</div>
        ) : null}

        <form action={loginAction} className="auth-form">
          <label>
            Owner email
            <input name="email" placeholder="owner@example.com" type="email" />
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
