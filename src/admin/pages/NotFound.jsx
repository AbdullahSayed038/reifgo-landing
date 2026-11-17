import { Link } from "react-router-dom";

/** Any unknown /admin address: inside the menu and header, not a blank page (audit REIFGO-CMS-01). */
export default function NotFound() {
  return (
    <section className="adm-panel">
      <div className="adm-panel__empty">
        <h1 style={{ fontSize: 20, margin: "0 0 6px" }}>This page doesn't exist</h1>
        <p style={{ margin: "0 0 14px" }}>The link may be old or mistyped.</p>
        <Link className="adm-btn adm-btn--primary" to="/admin">Back to the dashboard</Link>
      </div>
    </section>
  );
}
