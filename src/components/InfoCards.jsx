import { Link } from "react-router-dom";
import ContentPlaceholder from "./ContentPlaceholder.jsx";
import "./InfoCards.css";

/**
 * A titled section of cards. A card without a body shows a placeholder, so
 * the section's shape can be reviewed before the copy exists.
 */
export default function InfoCards({ id, eyebrow, title, cards, soft = false }) {
  return (
    <section id={id} className={`info section${soft ? " info--soft" : ""}`}>
      <div className="container">
        <div className="info__head" data-reveal>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="heading h2">{title}</h2>
        </div>
        <ul className="info__grid">
          {cards.map((card, i) => (
            <li key={card.title} className="info__card" data-reveal style={{ "--reveal-delay": `${i * 0.07}s` }}>
              <h3 className="info__title">{card.title}</h3>
              {card.body ? (
                <p className="info__body">{card.body}</p>
              ) : (
                <ContentPlaceholder>{card.needed ?? "A short description from REIFGO."}</ContentPlaceholder>
              )}
              {card.link && (
                <Link className="arrow-link info__link" to={card.link.to}>
                  {card.link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
