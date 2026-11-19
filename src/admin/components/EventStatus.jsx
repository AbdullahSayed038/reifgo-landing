// Event approval states (Syed, Nov 18), on the existing badge colours.
const LOOK = {
  draft: ["new", "Draft"],
  pending: ["pending", "Waiting for approval"],
  published: ["active", "Published"],
  cancelled: ["closed_lost", "Cancelled"],
};

export default function EventStatus({ value }) {
  const [cls, label] = LOOK[value] ?? ["new", value ?? "Draft"];
  return <span className={`adm-badge adm-badge--${cls}`}>{label}</span>;
}
