const dashboardSignals = [
  "Shared motion tokens keep public and admin interactions aligned.",
  "Payload custom views let the repo own polish without patching vendor code.",
  "Reduced-motion behavior stays functional first for editing and review work.",
];

export function DashboardOverview() {
  return (
    <section className="asym-admin-dashboard-overview">
      <div className="asym-admin-dashboard-overview__header">
        <p className="asym-admin-kicker">Mission-built editorial control</p>
        <h1 className="asym-admin-title">
          One calm surface for content, trust, and system visibility.
        </h1>
      </div>
      <p className="asym-admin-copy">
        Use the admin to keep marketing pages current, preserve trust signals,
        and review changes inside the same restrained motion language as the
        public site.
      </p>
      <ul className="asym-admin-list">
        {dashboardSignals.map((signal) => (
          <li key={signal} className="asym-admin-list__item">
            <span className="asym-admin-list__dot" aria-hidden="true" />
            <span>{signal}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
