import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, can, getSession, uploadImage } from "../api.js";
import EventStatus from "../components/EventStatus.jsx";
import FormField from "../components/FormField.jsx";
import { useToast } from "../components/Toast.jsx";
import { useDragReorder, moveItem } from "../useDragReorder.js";

const EMPTY = {
  title: "",
  date: "",
  location: "",
  type: "in_person",
  pass_type: "",
  subtitle: "",
  description: "",
  image_url: "",
  entry_fee: "",
  venue_address: "",
  host_name: "",
  host_role: "",
  host_photo_url: "",
  meeting_platform: "",
  meeting_url: "",
  meeting_access_minutes: "",
  property_ids: [],
  developer_ids: [],
};

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time.
const toLocalInput = (iso) => {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const str = (v) => (v === "" || v == null ? undefined : v);

export default function EventForm() {
  const { id } = useParams();
  const isNew = !id;
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  // Approval state (Syed, Nov 18): draft -> waiting for approval -> published.
  const [status, setStatus] = useState({ status: "draft", review_note: null, submitted_by: null, published_by: null });
  const approver = can("events_approve", getSession());
  const [properties, setProperties] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const navigate = useNavigate();
  const toast = useToast();

  // Hero image upload (September round) — the URL box stays for pasting a
  // hosted image; the button fills it from a file.
  const heroFileRef = useRef(null);
  const [uploadingHero, setUploadingHero] = useState(false);
  const uploadHero = async (file) => {
    if (!file) return;
    setUploadingHero(true);
    try {
      const { url } = await uploadImage(file);
      setForm((f) => ({ ...f, image_url: url }));
      toast.success("Hero image uploaded");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploadingHero(false);
      if (heroFileRef.current) heroFileRef.current.value = "";
    }
  };

  // Scoped by the signed-in role server-side, so a developer only ever picks
  // from their own projects.
  useEffect(() => {
    api.get("/admin/properties").then(setProperties).catch(() => {});
    api.get("/admin/developers").then(setDevelopers).catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) return;
    api
      .get(`/admin/events/${id}`)
      .then((ev) => {
        setStatus({ status: ev.status, review_note: ev.review_note, submitted_by: ev.submitted_by, published_by: ev.published_by });
        setForm({
          title: ev.title ?? "",
          date: ev.date ? toLocalInput(ev.date) : "",
          location: ev.location ?? "",
          type: ev.type,
          pass_type: ev.pass_type ?? "",
          subtitle: ev.subtitle ?? "",
          description: ev.description ?? "",
          image_url: ev.image_url ?? "",
          entry_fee: ev.entry_fee ?? "",
          venue_address: ev.venue_address ?? "",
          host_name: ev.host_name ?? "",
          host_role: ev.host_role ?? "",
          host_photo_url: ev.host_photo_url ?? "",
          meeting_platform: ev.meeting_platform ?? "",
          meeting_url: ev.meeting_url ?? "",
          meeting_access_minutes:
            ev.meeting_access_minutes == null ? "" : String(ev.meeting_access_minutes),
          // The API returns join rows; the form works in plain id lists.
          property_ids: (ev.properties ?? []).map((r) => r.property_id ?? r.property?.id),
          developer_ids: (ev.developers ?? []).map((r) => r.developer_id ?? r.developer?.id),
        });
      })
      .catch((e) => toast.error(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!form.date) {
      toast.error("Pick a date and time");
      return;
    }
    setBusy(true);

    const payload = {
      title: form.title,
      date: new Date(form.date).toISOString(),
      location: str(form.location),
      type: form.type,
      pass_type: str(form.pass_type),
      subtitle: str(form.subtitle?.trim()),
      description: str(form.description),
      image_url: str(form.image_url),
      entry_fee: str(form.entry_fee),
      venue_address: str(form.venue_address),
      host_name: str(form.host_name),
      host_role: str(form.host_role),
      host_photo_url: str(form.host_photo_url),
      meeting_platform: str(form.meeting_platform),
      meeting_url: str(form.meeting_url),
      meeting_access_minutes:
        form.meeting_access_minutes === "" ? undefined : Number(form.meeting_access_minutes),
      // Always sent, even when empty: the API replaces these lists wholesale,
      // so an omitted list would mean "leave alone" and a removal would not
      // stick.
      property_ids: form.property_ids,
      developer_ids: form.developer_ids,
      // (No app/website switches: events show only in the app, and the server has
      // never had those fields, so sending them made every save fail.)
    };

    try {
      if (isNew) {
        const created = await api.post("/admin/events", payload);
        toast.success("Draft saved. Send it for approval when it's ready.");
        setBusy(false);
        navigate(`/admin/events/${created.id}`);
        return;
      } else {
        await api.patch(`/admin/events/${id}`, payload);
        toast.success("Event saved");
      }
      navigate("/admin/events");
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  const step = async (name, message) => {
    let note;
    if (name === "send_back") {
      note = window.prompt("What needs changing? (they see this on the event)") ?? null;
      if (note === null) return;
    }
    if (name === "unpublish" && !window.confirm("Unpublish this event? It disappears from the app and website until it's approved again.")) return;
    if (name === "cancel" && !window.confirm("Cancel this event? It leaves the list, and its page says it was cancelled.")) return;
    setBusy(true);
    try {
      const ev = await api.post(`/admin/events/${id}/${name}`, note ? { note } : {});
      setStatus({ status: ev.status, review_note: ev.review_note, submitted_by: ev.submitted_by, published_by: ev.published_by });
      toast.success(message);
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  };

  return (
    <>
      <header className="adm-page-head">
        <div>
          <nav className="adm-crumbs">
            <Link to="/admin/events">Events</Link>
            <span>/</span>
            <span>{isNew ? "New" : form.title || "Edit"}</span>
          </nav>
          <h1>{isNew ? "New event" : form.title || "Edit event"}</h1>
        </div>
      </header>

      {isNew ? (
        <p className="adm-note">New events are saved as drafts. Send it for approval when it's ready; it goes live when the events approver publishes it.</p>
      ) : (
        <section className="adm-panel">
          <header className="adm-panel__head">
            <h2>Status</h2>
            <EventStatus value={status.status} />
          </header>
          <div style={{ padding: "0 20px 18px", display: "grid", gap: 12 }}>
            <p className="adm-muted" style={{ margin: 0 }}>
              {status.status === "draft" && "Only the team can see it. Save your changes, then send it for approval."}
              {status.status === "pending" && `Sent for approval${status.submitted_by ? ` by ${status.submitted_by}` : ""}. Not public yet.`}
              {status.status === "published" && `Live on the app and website${status.published_by ? `. Published by ${status.published_by}` : ""}.`}
              {status.status === "cancelled" && "Cancelled. It's off the list; its page tells people it was cancelled."}
            </p>
            {status.review_note && status.status === "draft" && (
              <p className="adm-note adm-note--warn" style={{ margin: 0 }}>Sent back: {status.review_note}</p>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {status.status === "draft" && (
                <button type="button" className="adm-btn adm-btn--primary" disabled={busy} onClick={() => step("submit", "Sent for approval")}>
                  Send for approval
                </button>
              )}
              {approver && (status.status === "pending" || status.status === "draft") && (
                <button type="button" className="adm-btn adm-btn--primary" disabled={busy} onClick={() => step("approve", "Published")}>
                  Approve and publish
                </button>
              )}
              {approver && status.status === "pending" && (
                <button type="button" className="adm-btn adm-btn--ghost" disabled={busy} onClick={() => step("send_back", "Sent back")}>
                  Send back
                </button>
              )}
              {approver && status.status === "published" && (
                <button type="button" className="adm-btn adm-btn--ghost" disabled={busy} onClick={() => step("unpublish", "Unpublished")}>
                  Unpublish
                </button>
              )}
              {approver && status.status !== "cancelled" && (
                <button type="button" className="adm-btn adm-btn--danger" disabled={busy} onClick={() => step("cancel", "Event cancelled")}>
                  Cancel event
                </button>
              )}
            </div>
            {!approver && status.status !== "cancelled" && (
              <p className="adm-muted" style={{ margin: 0, fontSize: 12.5 }}>Only the events approver can publish, unpublish or cancel.</p>
            )}
          </div>
        </section>
      )}

      <form className="adm-form" onSubmit={submit}>
        <section className="adm-panel">
          <header className="adm-panel__head"><h2>Details</h2></header>
          <div className="adm-form-grid">
            <FormField label="Title" required value={form.title} onChange={set("title")} span={2} />
            <FormField label="Date & time" type="datetime-local" required value={form.date} onChange={set("date")} />
            <FormField
              label="Type"
              type="select"
              value={form.type}
              onChange={set("type")}
              options={[
                { value: "in_person", label: "In person" },
                { value: "virtual", label: "Virtual" },
              ]}
            />
            <FormField label="Location" value={form.location} onChange={set("location")} placeholder="Marina Bay Sands, Singapore" />
            <FormField label="Pass type" value={form.pass_type} onChange={set("pass_type")} placeholder="Investor pass" />
            <FormField
              label="Subtitle"
              value={form.subtitle}
              onChange={set("subtitle")}
              placeholder="Exclusive presentation of the Ethereal District"
              hint="One line under the title on the app's event page."
              span={2}
            />
            <FormField label="Description" type="textarea" value={form.description} onChange={set("description")} span={2} />
          </div>
        </section>

        <section className="adm-panel">
          <header className="adm-panel__head"><h2>Presentation</h2></header>
          <div className="adm-hero-upload">
            <div className="adm-hero-upload__preview">
              {form.image_url ? (
                <img src={form.image_url} alt="Event hero preview" />
              ) : (
                <span>No hero image — the app shows a default photo.</span>
              )}
            </div>
            <div className="adm-hero-upload__actions">
              <input
                ref={heroFileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => uploadHero(e.target.files?.[0])}
              />
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                disabled={uploadingHero}
                onClick={() => heroFileRef.current?.click()}
              >
                {uploadingHero ? "Uploading…" : form.image_url ? "↑ Replace image" : "↑ Upload image"}
              </button>
              {form.image_url && (
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => setForm((f) => ({ ...f, image_url: "" }))}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
          <div className="adm-form-grid">
            <FormField
              label="Hero image URL"
              hint="Or paste a link to an image that's already hosted. JPG or PNG, up to 2.5 MB when uploading."
              value={form.image_url?.startsWith("data:") ? "" : form.image_url}
              onChange={set("image_url")}
              placeholder={form.image_url?.startsWith("data:") ? "Uploaded image in use" : "https://…"}
              span={2}
            />
            <FormField
              label="Entry fee"
              value={form.entry_fee}
              onChange={set("entry_fee")}
              placeholder="Free"
            />
            <FormField
              label="Venue address"
              value={form.venue_address}
              onChange={set("venue_address")}
              placeholder="ExCeL London, Royal Victoria Dock, E16 1XL"
            />
          </div>
        </section>

        <section className="adm-panel">
          <header className="adm-panel__head">
            <h2>Host</h2>
            <p className="adm-panel__note">Leave blank to hide the section on the app.</p>
          </header>
          <div className="adm-form-grid">
            <FormField label="Name" value={form.host_name} onChange={set("host_name")} />
            <FormField label="Role" value={form.host_role} onChange={set("host_role")} placeholder="Investor Advisor" />
            <FormField label="Photo URL" value={form.host_photo_url} onChange={set("host_photo_url")} span={2} placeholder="https://…" />
          </div>
        </section>

        {form.type === "virtual" && (
          <section className="adm-panel">
            <header className="adm-panel__head"><h2>Online meeting</h2></header>
            <div className="adm-form-grid">
              <FormField label="Platform" value={form.meeting_platform} onChange={set("meeting_platform")} placeholder="Microsoft Teams" />
              <FormField
                label="Access opens (minutes before)"
                type="number"
                value={form.meeting_access_minutes}
                onChange={set("meeting_access_minutes")}
                placeholder="10"
              />
              <FormField label="Join URL" value={form.meeting_url} onChange={set("meeting_url")} span={2} placeholder="https://…" />
            </div>
          </section>
        )}

        <section className="adm-panel">
          <header className="adm-panel__head">
            <h2>Featured projects</h2>
            <p className="adm-panel__note">Tick to feature. Drag a ticked project by its handle to set the order on the event page.</p>
          </header>
          <MultiPicker
            options={properties.map((p) => ({ id: p.id, label: p.name, meta: p.location }))}
            selected={form.property_ids}
            onChange={set("property_ids")}
            empty="No properties available."
          />
        </section>

        <section className="adm-panel">
          <header className="adm-panel__head">
            <h2>Presenting developers</h2>
            <p className="adm-panel__note">Tick to include. Drag a ticked developer by its handle to set the order.</p>
          </header>
          <MultiPicker
            options={developers.map((d) => ({ id: d.id, label: (d.name || "").replace(/\s+/g, " ") }))}
            selected={form.developer_ids}
            onChange={set("developer_ids")}
            empty="No developers available."
          />
        </section>

        <footer className="adm-form-actions">
          <Link className="adm-btn adm-btn--ghost" to="/admin/events">Cancel</Link>
          <button className="adm-btn adm-btn--primary" disabled={busy}>
            {busy ? "Saving…" : isNew ? "Create event" : "Save changes"}
          </button>
        </footer>
      </form>
    </>
  );
}

/**
 * Checkbox list whose ticked items can be dragged into order, because the API
 * stores display_order from the array position — so the order here is the
 * order on the app.
 *
 * Ticked items sit at the top in their chosen order, the rest follow in their
 * natural order; ticking appends to the end so it never reshuffles the rail.
 */
function MultiPicker({ options, selected, onChange, empty }) {
  const drag = useDragReorder((from, to) => onChange(moveItem(selected, from, to)));

  if (!options.length) return <p className="adm-panel__note adm-panel__pad">{empty}</p>;

  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  const byId = new Map(options.map((o) => [o.id, o]));
  // A selected id whose record was since deleted is dropped from the view
  // rather than rendered as a blank row.
  const picked = selected.map((id) => byId.get(id)).filter(Boolean);
  const rest = options.filter((o) => !selected.includes(o.id));

  return (
    <ul className="adm-picker">
      {picked.map((o) => {
        const at = selected.indexOf(o.id);
        return (
          <li key={o.id} {...drag.rowProps(at)} className={`adm-picker__item ${drag.rowClass(at)}`.trim()}>
            <span className="adm-repeater__grip adm-picker__grip" title="Drag to reorder" {...drag.handleProps(at)}>
              ⋮⋮
            </span>
            <label className="adm-picker__row">
              <input type="checkbox" checked onChange={() => toggle(o.id)} />
              <span className="adm-picker__label">
                {o.label}
                {o.meta ? <em className="adm-picker__meta">{o.meta}</em> : null}
              </span>
              <span className="adm-picker__order">{at + 1}</span>
            </label>
          </li>
        );
      })}
      {rest.map((o) => (
        <li key={o.id} className="adm-picker__item">
          <span className="adm-picker__grip adm-picker__grip--empty" />
          <label className="adm-picker__row">
            <input type="checkbox" checked={false} onChange={() => toggle(o.id)} />
            <span className="adm-picker__label">
              {o.label}
              {o.meta ? <em className="adm-picker__meta">{o.meta}</em> : null}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
