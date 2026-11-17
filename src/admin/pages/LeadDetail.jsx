import { useEffect, useState } from "react";
import { useCurrency } from "../currency.jsx";
import { Link, useParams } from "react-router-dom";
import { api, can, canSeeInvestors, getSession } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { useToast } from "../components/Toast.jsx";
import Presence from "../components/Presence.jsx";
import {
  APP_PROPERTY_URL,
  ESCALATION,
  LEAD_CATEGORY,
  LIFECYCLE,
  agentOptions,
  leadSource,
  STEP_LABEL,
  fmtDateTime,
  fmtHours,
  initials,
  leadCategory,
  stepIndex,
  timeAgo,
} from "../leadUtils.js";

const TL_ICON = { creation: "＋", assignment: "⇄", status: "✓", note: "✎" };

export default function LeadDetail() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [brokers, setBrokers] = useState([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { fmtMoney } = useCurrency();
  const session = getSession();
  // Any lead can go to any of REIFGO's agents (Oct 6), general ones included.
  const canAssign = can("leads_assign", session);

  useEffect(() => {
    setLoadError(null);
    api
      .get(`/admin/leads/${id}`)
      .then(setLead)
      .catch((e) => setLoadError(e.status === 404 || e.status === 400 ? "missing" : e.message));
    if (can("leads_assign", session)) api.get("/admin/brokers").then(setBrokers).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const patch = async (body, okMsg) => {
    setBusy(true);
    try {
      const updated = await api.patch(`/admin/leads/${id}`, body);
      setLead(updated);
      if (okMsg) toast.success(okMsg);
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  };

  const assign = (broker_id) =>
    patch({ assigned_broker_id: broker_id || null }, broker_id ? "Lead assigned" : "Lead unassigned");

  const setStatus = (status, msg) => patch({ status }, msg);

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim() || busy) return;
    setBusy(true);
    try {
      const updated = await api.post(`/admin/leads/${id}/activity`, { note: note.trim() });
      setLead(updated);
      setNote("");
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  };

  if (!lead) {
    return (
      <>
        <nav className="adm-crumbs"><Link to="/admin/leads">Leads</Link><span>/</span><span>…</span></nav>
        {loadError === "missing" ? (
          <section className="adm-panel">
            <div className="adm-panel__empty">
              <strong>Lead not found</strong>
              <p>It may have been removed, or it isn't one of yours.</p>
              <Link className="adm-btn adm-btn--ghost adm-btn--sm" to="/admin/leads">Back to Leads</Link>
            </div>
          </section>
        ) : loadError ? (
          <p className="adm-panel__empty">{loadError}</p>
        ) : (
          <p className="adm-panel__empty">Loading…</p>
        )}
      </>
    );
  }

  const idx = stepIndex(lead.status);
  const category = leadCategory(lead);
  const prop = lead.property;
  const esc = lead.escalation ? ESCALATION[lead.escalation] : null;
  const brokerOptions = agentOptions(brokers, lead);
  const source = leadSource(lead);

  // Which status actions to offer given the current state.
  const actions = [];
  if (lead.status === "assigned") actions.push(["contacted", "Mark contacted", "primary"]);
  if (lead.status === "contacted") actions.push(["qualified", "Mark qualified", "primary"]);
  if (lead.status === "contacted" || lead.status === "qualified") {
    actions.push(["closed_won", "Close · won", "primary"]);
    actions.push(["closed_lost", "Close · lost", "danger"]);
  }
  if (lead.status?.startsWith("closed")) actions.push(["contacted", "Reopen", "ghost"]);

  return (
    <>
      <header className="adm-page-head">
        <div>
          <nav className="adm-crumbs">
            <Link to="/admin/leads">Leads</Link>
            <span>/</span>
            <span>{lead.user?.full_name || "Enquiry"}</span>
          </nav>
          <h1>{lead.user?.full_name || "Website enquiry"}</h1>
          <p>{lead.property?.name ?? lead.developer_name ?? lead.interest ?? "General enquiry"} · received {timeAgo(lead.created_at)}</p>
        </div>
        <StatusBadge value={lead.status} />
      </header>

      {esc && (
        <div className={`adm-esc-banner adm-esc-banner--${esc.tone}`}>
          ⚠ {esc.label}: no reply from the Sales Agent within {lead.escalation === "reifgo" ? "48h" : "24h"} of assignment.
        </div>
      )}

      <div className="adm-detail-grid">
        {/* Main column */}
        <div>
          <section className="adm-panel">
            <header className="adm-panel__head"><h2>Lifecycle</h2></header>
            <div className="adm-stepper">
              {LIFECYCLE.map((step, i) => {
                let cls = "adm-step";
                if (i < 4 && i <= idx) cls += " is-done";
                if (i === 4 && idx === 4) {
                  cls += lead.status === "closed_won" ? " is-won" : " is-lost";
                } else if (i === 4 && idx >= 4) {
                  cls += " is-done";
                }
                return (
                  <div key={step} className={cls}>
                    {i === 4 && lead.status === "closed_won"
                      ? "Won"
                      : i === 4 && lead.status === "closed_lost"
                        ? "Lost"
                        : STEP_LABEL[step]}
                  </div>
                );
              })}
            </div>

            {actions.length > 0 ? (
              <div className="adm-status-actions" style={{ marginTop: 18 }}>
                {actions.map(([status, label, tone]) => (
                  <button
                    key={label}
                    className={`adm-btn adm-btn--${tone}`}
                    disabled={busy}
                    onClick={() => setStatus(status, `Marked ${label.replace(/^Mark /, "").toLowerCase()}`)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : lead.status === "new" ? (
              <p className="adm-panel__empty" style={{ marginTop: 14 }}>
                {canAssign ? "Assign a Sales Agent to start the pipeline." : "Waiting to be assigned."}
              </p>
            ) : null}
          </section>

          <section className="adm-panel">
            <header className="adm-panel__head"><h2>Activity</h2></header>

            <form className="adm-note-form" onSubmit={addNote}>
              <textarea
                aria-label="Note"
                placeholder="Log a call, note next steps…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button className="adm-btn adm-btn--primary" disabled={busy || !note.trim()}>
                  Add note
                </button>
              </div>
            </form>

            <div className="adm-timeline">
              {lead.activity.map((a) => (
                <div className="adm-tl" key={a.id}>
                  <span className={`adm-tl__dot adm-tl__dot--${a.type}`} aria-hidden="true">
                    {TL_ICON[a.type] ?? "•"}
                  </span>
                  <div className="adm-tl__body">
                    <p>{a.note}</p>
                    <div className="adm-tl__meta">{a.actor} · {timeAgo(a.at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Side column */}
        <div>
          {prop && (
            // Syed: an agent opening a lead should see which listing it is
            // about without hunting for it.
            <section className="adm-panel">
              <header className="adm-panel__head"><h2>Linked property</h2></header>
              <div className="adm-linked-prop">
                {prop.media?.[0]?.url && (
                  <img className="adm-linked-prop__img" src={prop.media[0].url} alt="" loading="lazy" />
                )}
                <div className="adm-linked-prop__head">
                  <strong>{prop.name}</strong>
                  <span>{[lead.developer_name, prop.location].filter(Boolean).join(" · ")}</span>
                </div>
                {(prop.property_type || prop.min_entry_price != null || prop.payment_plan || prop.handover || prop.status) && (
                <dl className="adm-kv">
                  {prop.property_type && (<><dt>Type</dt><dd>{prop.property_type}</dd></>)}
                  {prop.min_entry_price != null && (<><dt>From</dt><dd>{fmtMoney(prop.min_entry_price, prop.currency)}</dd></>)}
                  {prop.payment_plan && (<><dt>Payment plan</dt><dd>{prop.payment_plan}</dd></>)}
                  {prop.handover && (<><dt>Handover</dt><dd>{prop.handover}</dd></>)}
                  {prop.status && (<><dt>Status</dt><dd><StatusBadge value={prop.status} /></dd></>)}
                </dl>
                )}
                <div className="adm-linked-prop__actions">
                  <a className="adm-btn adm-btn--ghost adm-btn--sm" href={APP_PROPERTY_URL(prop.id)} target="_blank" rel="noopener noreferrer">
                    View listing ↗
                  </a>
                  {can("developers", session) && (
                    <Link className="adm-btn adm-btn--ghost adm-btn--sm" to={`/admin/properties/${prop.id}`}>
                      Open in CMS
                    </Link>
                  )}
                </div>
              </div>
            </section>
          )}

          <section className="adm-panel">
            <header className="adm-panel__head"><h2>Contact</h2></header>
            <dl className="adm-kv">
              <dt>Phone</dt><dd>{lead.user?.phone ?? "—"}</dd>
              <dt>Email</dt><dd>{lead.user?.email ?? "—"}</dd>
              <dt>Lead type</dt><dd><span className={`adm-badge adm-badge--lead-${category}`}>{LEAD_CATEGORY[category]}</span></dd>
              <dt>Request</dt><dd><StatusBadge value={lead.lead_type} /></dd>
              <dt>Sent from</dt>
              <dd>
                {source.label}
                {source.page && <span className="adm-muted"> ({source.page})</span>}
              </dd>
              {!lead.property && lead.developer_name && (<><dt>Developer</dt><dd>{lead.developer_name}</dd></>)}
              {lead.interest && (<><dt>Interest</dt><dd>{lead.interest}</dd></>)}
              <dt>Received</dt><dd>{fmtDateTime(lead.created_at)}</dd>
              {lead.response_hours != null && (<><dt>First response</dt><dd>{fmtHours(lead.response_hours)}</dd></>)}
            </dl>
            {lead.user?.id && lead.source !== "website" && canSeeInvestors(session) && (
              <Link className="adm-btn adm-btn--ghost adm-btn--sm" style={{ marginTop: 12 }} to={`/admin/users/${lead.user.id}`}>
                Open investor profile
              </Link>
            )}
            {lead.message && (
              // The app sends the inquiry answers one per line.
              <p className="adm-tl__meta" style={{ marginTop: 12, whiteSpace: "pre-line" }}>{lead.message}</p>
            )}
          </section>

          {(
            <section className="adm-panel">
              <header className="adm-panel__head"><h2>Assignment</h2></header>
              {canAssign ? (
                <div className="adm-assign">
                  <select
                    aria-label="Assign to"
                    value={lead.assigned_broker_id ?? ""}
                    disabled={busy}
                    onChange={(e) => assign(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {brokerOptions.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}{b.covering ? ` · covers ${lead.developer_name}` : ""}</option>
                    ))}
                  </select>
                </div>
              ) : lead.broker ? (
                <span className="adm-assigned-chip">
                  <span className="adm-avatar">{initials(lead.broker.name)}</span>
                  {lead.broker.name}
                </span>
              ) : (
                <p className="adm-panel__empty">Not yet assigned.</p>
              )}
              {lead.assigned_at && (
                <p className="adm-tl__meta" style={{ marginTop: 10 }}>
                  Assigned {timeAgo(lead.assigned_at)}
                </p>
              )}
              {lead.broker && (
                <p className="adm-tl__meta" style={{ marginTop: 6 }}>
                  {lead.broker.name}: <Presence at={lead.broker.last_seen_at} />
                </p>
              )}
              {lead.rotation_expires_at && lead.status === "assigned" && (
                // Auto rotation: the clock the agent is on.
                <p className="adm-note adm-note--warn" style={{ margin: "10px 0 0" }}>
                  Auto rotation: moves to the next agent{" "}
                  {new Date(lead.rotation_expires_at) > new Date()
                    ? `at ${fmtDateTime(lead.rotation_expires_at)}`
                    : "now"}{" "}
                  unless it's marked contacted.
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
