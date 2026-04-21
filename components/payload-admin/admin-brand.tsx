export function AdminBrandLogo() {
  return (
    <div className="asym-admin-brand" aria-label="Asym editorial control">
      <span className="asym-admin-brand__mark" aria-hidden="true">
        <span className="asym-admin-brand__mark-line asym-admin-brand__mark-line--primary" />
        <span className="asym-admin-brand__mark-line asym-admin-brand__mark-line--secondary" />
      </span>
      <span className="asym-admin-brand__copy">
        <span className="asym-admin-brand__eyebrow">ASYM CMS</span>
        <span className="asym-admin-brand__wordmark">Editorial Control</span>
      </span>
    </div>
  );
}

export function AdminBrandIcon() {
  return (
    <span
      className="asym-admin-brand asym-admin-brand--icon"
      aria-hidden="true"
    >
      <span className="asym-admin-brand__mark">
        <span className="asym-admin-brand__mark-line asym-admin-brand__mark-line--primary" />
        <span className="asym-admin-brand__mark-line asym-admin-brand__mark-line--secondary" />
      </span>
    </span>
  );
}
