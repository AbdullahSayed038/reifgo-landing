// Brochure autofill (CMS side). The server reads the uploaded brochure with
// Claude and returns a draft; nothing here saves. The person ticks which
// fields to take, the form fills, and they save as usual.

import { api } from "./api.js";

/** The single text and number fields a brochure can fill, in form order. */
const SINGLE_FIELDS = [
  ["name", "Name"],
  ["country", "Country"],
  ["city", "City"],
  ["district", "Area"],
  ["property_type", "Property type"],
  ["ownership_type", "Ownership"],
  ["payment_plan", "Payment plan"],
  ["min_entry_price", "Starting price"],
  ["total_area", "Total area (sq ft)"],
  ["completion_date", "Completion date"],
  ["handover", "Handover"],
  ["overview", "Overview"],
];

/** The lists a brochure can fill. Taking one replaces the rows already there. */
const LIST_FIELDS = [
  ["unit_types", "Unit types", (u) => u.name],
  ["amenities", "Amenities", (a) => a.label],
  ["nearby_places", "Nearby places", (n) => n.name],
];

const UPLOAD_ID = /\/uploads\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

/** The upload id of a brochure stored on our server, or null for any other link. */
export const brochureUploadId = (url) => url?.match(UPLOAD_ID)?.[1] ?? null;

/** Asks the server to read the brochure. Takes 10 to 30 seconds. */
export const readBrochure = (uploadId) => api.post("/admin/brochure-autofill", { upload_id: uploadId });

const isBlank = (v) => v === "" || v == null || (Array.isArray(v) && v.length === 0);
const asText = (v) => (v == null ? "" : String(v));

/**
 * One line per field the brochure filled, for the review step. A field the
 * form already has is left unticked, so nothing typed by hand is replaced
 * without the person choosing it.
 */
export function draftChanges(form, draft) {
  const singles = SINGLE_FIELDS.filter(([key]) => !isBlank(draft[key]) && asText(draft[key]) !== asText(form[key])).map(
    ([key, label]) => ({
      key,
      label,
      current: asText(form[key]),
      proposed: asText(draft[key]),
      checked: isBlank(form[key]),
    }),
  );
  const lists = LIST_FIELDS.filter(([key]) => !isBlank(draft[key])).map(([key, label, name]) => ({
    key,
    label,
    current: form[key].length ? `${form[key].length} row${form[key].length === 1 ? "" : "s"}, replaced if ticked` : "",
    proposed: draft[key].map(name).join(", "),
    checked: form[key].length === 0,
  }));
  return [...singles, ...lists];
}

/** The draft's rows in the shape the form's row editors use. */
const toRows = {
  unit_types: (rows) =>
    rows.map((u) => ({
      name: u.name,
      min_area: u.min_area ?? "",
      max_area: u.max_area ?? "",
      from_price: u.from_price ?? "",
      bedrooms: u.bedrooms ?? "",
      available_units: "",
      floor_plan_url: "",
    })),
  amenities: (rows, knownAmenities) =>
    rows.map((a) => ({ ...a, custom: !knownAmenities.has(a.label.toLowerCase()) })),
  nearby_places: (rows) =>
    rows.map((n) => ({
      name: n.name,
      icon: n.icon ?? "",
      travel_minutes: n.travel_minutes ?? "",
      travel_mode: n.travel_mode ?? "drive",
      distance_km: n.distance_km ?? "",
    })),
};

/** The form with the ticked fields taken from the draft. */
export function applyDraft(form, draft, keys, knownAmenities = new Set()) {
  const next = { ...form };
  for (const key of keys) {
    next[key] = toRows[key] ? toRows[key](draft[key], knownAmenities) : asText(draft[key]);
  }
  return next;
}
