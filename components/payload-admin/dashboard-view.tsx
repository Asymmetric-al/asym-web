import { DashboardOverview } from "@/components/payload-admin/dashboard-overview";
import type { AdminViewServerProps } from "payload";

const editorialActions = [
  {
    href: "/admin/collections/users",
    label: "Manage admin users",
    description: "Review access for the editorial and operations team.",
  },
  {
    href: "/",
    label: "Open marketing site",
    description: "Check public motion, copy, and trust surfaces in context.",
  },
  {
    href: "/platform",
    label: "Review platform story",
    description: "Inspect the page most likely to drift from the shared system.",
  },
] as const;

export function DashboardView({ clientConfig, initPageResult }: AdminViewServerProps) {
  const adminRoute = clientConfig.routes?.admin ?? "/admin";
  const user = initPageResult.req.user;
  const userLabel =
    user && typeof user === "object" && "email" in user && typeof user.email === "string"
      ? user.email
      : "operator";

  return (
    <div className="asym-admin-dashboard-view">
      <DashboardOverview />

      <div className="asym-admin-dashboard-view__grid">
        <section className="asym-admin-panel asym-admin-panel--hero">
          <p className="asym-admin-kicker">Current operator</p>
          <h2 className="asym-admin-title asym-admin-title--compact">
            Signed in as {userLabel}.
          </h2>
          <p className="asym-admin-copy">
            This admin stays intentionally quiet. Motion should clarify state,
            never slow down writing, editing, or review.
          </p>
          <div className="asym-admin-chip-row">
            {initPageResult.visibleEntities.collections.map((collection) => (
              <span key={collection} className="asym-admin-chip">
                collection: {collection}
              </span>
            ))}
            {initPageResult.visibleEntities.globals.map((global) => (
              <span key={global} className="asym-admin-chip">
                global: {global}
              </span>
            ))}
          </div>
        </section>

        <section className="asym-admin-panel">
          <p className="asym-admin-kicker">Quick actions</p>
          <div className="asym-admin-link-list">
            {editorialActions.map((action) => {
              const href =
                action.href.startsWith("/admin") && adminRoute !== "/admin"
                  ? action.href.replace("/admin", adminRoute)
                  : action.href;

              return (
                <a
                  key={action.label}
                  href={href}
                  className="asym-admin-link-card"
                >
                  <span className="asym-admin-link-card__title">
                    {action.label}
                  </span>
                  <span className="asym-admin-link-card__copy">
                    {action.description}
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="asym-admin-panel">
          <p className="asym-admin-kicker">Operating note</p>
          <p className="asym-admin-copy">
            Keep public trust language visible, keep admin feedback immediate,
            and prefer small, explicit transitions over ornamental movement.
          </p>
        </section>
      </div>
    </div>
  );
}
