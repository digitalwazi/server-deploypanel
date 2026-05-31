import Link from "next/link";
import { AppShell } from "../../_components/AppShell";
import { requireOwnerSession } from "../../_lib/auth";

const releases = [
  {
    version: "0.1.0",
    channel: "stable",
    artifact: "deploypanel-0.1.0.tar.gz",
    status: "Published"
  },
  {
    version: "0.2.0-beta.1",
    channel: "beta",
    artifact: "deploypanel-0.2.0-beta.1.tar.gz",
    status: "Draft"
  }
];

export default async function OwnerReleasesPage() {
  await requireOwnerSession();

  return (
    <AppShell
      activeHref="/owner/releases"
      title="Releases"
      subtitle="Control which versions customers can download and install."
      actions={
        <>
          <Link className="button" href="/owner/downloads">
            Download Rules
          </Link>
          <Link className="button primary" href="/owner/releases?action=new">
            New Release
          </Link>
        </>
      }
    >
      <section className="panel">
        <div className="panel-head">
          <h2>Release Channels</h2>
          <span className="status info">Signed packages later</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Version</th>
                <th>Channel</th>
                <th>Artifact</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {releases.map((release) => (
                <tr key={release.version}>
                  <td>{release.version}</td>
                  <td>{release.channel}</td>
                  <td>
                    <code>{release.artifact}</code>
                  </td>
                  <td>
                    <span
                      className={
                        release.status === "Published"
                          ? "status"
                          : "status warning"
                      }
                    >
                      {release.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
