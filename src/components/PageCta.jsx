import { useLeadModal } from "./LeadModal.jsx";
import StoreButtons from "./StoreButtons.jsx";
import "./ServicesCta.css";

/**
 * The closing call to action on the content pages: same frame as the
 * Services page's (ServicesCta.css). Shows one lead form button, the store
 * buttons, or both.
 */
export default function PageCta({ title, lead, action, showStores = false }) {
  const openLead = useLeadModal();

  return (
    <section className="scta section">
      <div className="scta__box" data-reveal>
        <h2 className="scta__title">{title}</h2>
        {lead && <p className="scta__lead">{lead}</p>}
        {action && (
          <button type="button" className="btn btn--lg scta__btn" onClick={() => openLead(action.intent)}>
            {action.label}
          </button>
        )}
        {showStores && <StoreButtons />}
      </div>
    </section>
  );
}
