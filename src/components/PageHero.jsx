import { useLeadModal } from "./LeadModal.jsx";
import "./ServicesHero.css";

/**
 * The page-top hero for the content pages. Same frame as the Services hero
 * (ServicesHero.css), so every inner page opens the same way; the image is
 * optional. Each action either opens a lead form (`intent`) or links (`href`).
 */
export default function PageHero({ eyebrow, title, lead, image, imageAlt = "", actions = [] }) {
  const openLead = useLeadModal();

  return (
    <section className="shero">
      {image && <img className="shero__bg" src={image} alt={imageAlt} />}
      {image && <span className="shero__scrim" aria-hidden="true" />}

      <div className="shero__inner container">
        <div className="shero__content" data-reveal>
          <span className="shero__eyebrow">{eyebrow}</span>
          <h1 className="shero__title">{title}</h1>
          {lead && <p className="shero__lead">{lead}</p>}
          {actions.length > 0 && (
            <div className="shero__actions">
              {actions.map((action, i) => {
                const className = `btn btn--lg${i > 0 ? " btn--ghost" : ""}`;
                return action.intent ? (
                  <button key={action.label} type="button" className={className} onClick={() => openLead(action.intent)}>
                    {action.label}
                  </button>
                ) : (
                  <a key={action.label} className={className} href={action.href}>
                    {action.label}
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
