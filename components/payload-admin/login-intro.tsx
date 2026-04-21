const loginSignals = [
  "Content edits should feel direct, not theatrical.",
  "Trust surfaces stay public, inspectable, and easy to update.",
  "Reduced-motion behavior applies here too.",
];

export function LoginIntro() {
  return (
    <section className="asym-admin-login-intro">
      <p className="asym-admin-kicker">Mission-built editorial system</p>
      <h1 className="asym-admin-title">
        Content, trust, and system stewardship in one calm control surface.
      </h1>
      <p className="asym-admin-copy">
        Sign in to update the site without breaking the tone. The admin inherits
        the same fast, restrained motion rules as the public experience.
      </p>
      <ul className="asym-admin-list">
        {loginSignals.map((signal) => (
          <li key={signal} className="asym-admin-list__item">
            <span className="asym-admin-list__dot" aria-hidden="true" />
            <span>{signal}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
