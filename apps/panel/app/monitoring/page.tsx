import { AppShell } from "../_components/AppShell";

export default function MonitoringPage() {
  return (
    <AppShell activeHref="/monitoring" title="Monitoring" subtitle="Uptime, service, SSL, response-time, and alerting.">
      <section className="panel">
        <div className="panel-head"><h2>Monitoring Checks</h2><span className="status info">Agent command</span></div>
        <div className="feature-grid">
          <div className="feature"><strong>Uptime</strong><span>HTTP response status and latency checks.</span></div>
          <div className="feature"><strong>Services</strong><span>Nginx, PHP-FPM, MySQL, Docker status checks.</span></div>
          <div className="feature"><strong>SSL</strong><span>Expiry checks and renewal alerts.</span></div>
          <div className="feature"><strong>Alerts</strong><span>Email, webhook, and Telegram alert targets.</span></div>
        </div>
      </section>
    </AppShell>
  );
}
