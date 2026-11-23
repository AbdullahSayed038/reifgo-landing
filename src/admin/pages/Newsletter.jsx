import { useEffect, useState } from "react";
import { api } from "../api.js";
import DataTable from "../components/DataTable.jsx";
import { useToast } from "../components/Toast.jsx";

const fmt = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—");

/**
 * Newsletter sign-ups from the website and the app, each with the opt-in it
 * ticked (Syed, Nov 18). Nothing is sent yet: a provider gets connected later.
 */
export default function Newsletter() {
  const [rows, setRows] = useState(null);
  const toast = useToast();
  useEffect(() => {
    api.get("/admin/newsletter").then(setRows).catch((e) => toast.error(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportCsv = () => {
    const lines = [["email", "source", "consented_at", "consent_text"], ...(rows ?? []).map((r) => [r.email, r.source, r.consented_at, r.consent_text])];
    // A cell starting with = + - @ would run as a formula in Excel, so it gets a leading '.
    const cell = (v) => {
      const t = String(v ?? "");
      return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`;
    };
    const csv = lines.map((l) => l.map(cell).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "reifgo-newsletter.csv";
    a.click();
  };

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Newsletter</h1>
          <p>People who ticked the opt-in on the website or in the app. Nothing is sent yet; this list is kept until a sending service is connected.</p>
        </div>
        <button className="adm-btn adm-btn--ghost" onClick={exportCsv} disabled={!rows?.length}>
          Download CSV
        </button>
      </header>
      <DataTable
        rows={rows ?? []}
        searchKeys={["email"]}
        searchPlaceholder="Search emails…"
        emptyText={rows === null ? "Loading…" : "No sign-ups yet."}
        columns={[
          { key: "email", label: "Email" },
          { key: "source", label: "From", render: (r) => (r.source === "app" ? "App" : "Website"), width: 110 },
          { key: "consented_at", label: "Opted in", render: (r) => fmt(r.consented_at), width: 200 },
        ]}
      />
    </>
  );
}
