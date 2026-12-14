import ContentPlaceholder from "./ContentPlaceholder.jsx";
import { CONTACT } from "../lib/siteLinks.js";
import "./ContactDetails.css";

/** Phone, WhatsApp, email and office (Syed's brief), from siteLinks.js. */
const CHANNELS = [
  { key: "phone", label: "Phone", href: (v) => `tel:${v.replace(/\s+/g, "")}` },
  { key: "whatsapp", label: "WhatsApp", href: (v) => `https://wa.me/${v.replace(/\D/g, "")}` },
  { key: "email", label: "Email", href: (v) => `mailto:${v}` },
  { key: "office", label: "Office" },
];

export default function ContactDetails() {
  return (
    <section className="contact section">
      <ul className="contact__grid container">
        {CHANNELS.map((channel, i) => {
          const value = CONTACT[channel.key];
          return (
            <li key={channel.key} className="contact__item" data-reveal style={{ "--reveal-delay": `${i * 0.07}s` }}>
              <p className="eyebrow">{channel.label}</p>
              {!value && <ContentPlaceholder>REIFGO&apos;s {channel.label.toLowerCase()} (set CONTACT in src/lib/siteLinks.js).</ContentPlaceholder>}
              {value && channel.href && (
                <a className="contact__value" href={channel.href(value)}>
                  {value}
                </a>
              )}
              {value && !channel.href && <p className="contact__value">{value}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
