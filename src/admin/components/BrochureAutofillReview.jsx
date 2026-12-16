import { useState } from "react";
import Modal from "./Modal.jsx";

// Figma check needed: there is no frame for this review step yet, so it
// reuses the CMS's existing modal, note and button styles.

/**
 * The review step of brochure autofill: what the brochure says, next to what
 * the form has now. Only ticked fields fill; nothing is saved until the
 * person saves the listing.
 */
export default function BrochureAutofillReview({ changes, notes, onApply, onClose }) {
  const [picked, setPicked] = useState(() => new Set(changes.filter((c) => c.checked).map((c) => c.key)));
  const toggle = (key) =>
    setPicked((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const count = picked.size;
  return (
    <Modal
      wide
      title="Fill from brochure"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            disabled={count === 0}
            onClick={() => onApply([...picked])}
          >
            {count === 0 ? "Tick a field to fill" : `Fill ${count} field${count === 1 ? "" : "s"}`}
          </button>
        </>
      }
    >
      <p className="adm-autofill__intro">
        Read from the brochure by AI. Check each value: nothing is saved until you save the listing.
      </p>
      {notes.length > 0 && (
        <div className="adm-note adm-note--warn">
          <strong>Worth checking</strong>
          <ul className="adm-autofill__notes">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}
      {changes.length === 0 ? (
        <p className="adm-panel__empty">The brochure didn't add anything the form doesn't already have.</p>
      ) : (
        <ul className="adm-autofill__list">
          {changes.map((c) => (
            <li key={c.key}>
              <label className="adm-autofill__row">
                <input type="checkbox" checked={picked.has(c.key)} onChange={() => toggle(c.key)} />
                <span className="adm-autofill__text">
                  <strong>{c.label}</strong>
                  <span className="adm-autofill__value">{c.proposed}</span>
                  {c.current && <span className="adm-autofill__current">Now: {c.current}</span>}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
