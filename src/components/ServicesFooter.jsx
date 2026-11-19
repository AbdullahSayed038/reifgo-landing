import Icon from "./Icon.jsx";
import { NEWSLETTER_CONSENT, subscribeNewsletter } from "../lib/contentApi.js";
import "./ServicesFooter.css";
import { useState } from "react";
import FooterLink from "./FooterLink.jsx";
import { SOCIAL_URLS } from "../lib/siteLinks.js";

const SOCIAL = [
  {
    label: "LinkedIn",
    path: "M4.98 3.5A2 2 0 1 1 2.99 5.5 2 2 0 0 1 4.98 3.5zM3 8.5h4V21H3zM9.5 8.5h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4 0 4.88 2.6 4.88 6V21h-4v-5.4c0-1.3 0-3-1.83-3s-2.1 1.42-2.1 2.9V21h-4z",
  },
  {
    label: "X",
    path: "M3 3h4.6l4 5.4L16.4 3H21l-6.6 8.2L21.4 21h-4.6l-4.4-5.9L7 21H3l7-8.6L3 3z",
  },
  { label: "Website", circle: true },
];

// tone="dark" is the teal footer the Forum frame uses (Figma 198:713).
export default function ServicesFooter({ tone = "light" }) {
  const [newsNotice, setNewsNotice] = useState("");
  const [newsOptIn, setNewsOptIn] = useState(false);
  return (
    <footer className={`sftr${tone === "dark" ? " sftr--dark" : ""}`}>
      <div className="sftr__inner container">
        <div className="sftr__cols">
          <div className="sftr__brand">
            <span className="sftr__logo">
              <svg
                className="sftr__logo-mark"
                viewBox="0 0 27.8403 34.8564"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path fillRule="evenodd" clipRule="evenodd" d="M4.97202 5.67662L0 8.78631V14.4555L18.6158 25.3058H27.8403V19.0067L4.97202 5.67662Z" />
                <path fillRule="evenodd" clipRule="evenodd" d="M18.4889 29.4462L0 18.6681V24.0808L18.4889 34.8564V29.4462Z" />
                <path fillRule="evenodd" clipRule="evenodd" d="M27.8403 14.7916V8.78631L14.0521 0L8.46265 3.4956L27.8403 14.7916Z" />
              </svg>
              REIFGO
            </span>
            <p className="sftr__about">
              Connecting the world's most ambitious developers with institutional
              capital through rigorous data and strategic frameworks.
            </p>
            <div className="sftr__social">
              {SOCIAL.filter((s) => SOCIAL_URLS[s.label]).map((s) => (
                <a
                  key={s.label}
                  href={SOCIAL_URLS[s.label]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="sftr__social-link"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    {s.circle ? (
                      <g fill="none" stroke="currentColor" strokeWidth="1.6">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18" />
                      </g>
                    ) : (
                      <path fill="currentColor" d={s.path} />
                    )}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="sftr__col sftr__col--platform">
            <h6 className="sftr__col-title">Platform</h6>
            <FooterLink label="About Us" className="sftr__link" />
            <FooterLink label="Services" className="sftr__link" />
            <FooterLink label="Insights" className="sftr__link" />
          </div>

          <div className="sftr__col sftr__col--legal">
            <h6 className="sftr__col-title">Legal</h6>
            <FooterLink label="Privacy Policy" className="sftr__link" />
            <FooterLink label="Terms of Service" className="sftr__link" />
            <FooterLink label="Disclaimers" className="sftr__link" />
          </div>

          <div className="sftr__news">
            <h6 className="sftr__col-title">Newsletter</h6>
            <p className="sftr__news-text">
              Strategic market updates delivered to your inbox.
            </p>
            <form
              className="sftr__form"
              onSubmit={async (e) => {
                e.preventDefault();
                // Stored with the opt-in; sending gets connected later (Syed, Nov 18).
                if (!newsOptIn) return setNewsNotice("Please tick the box to sign up.");
                const email = e.currentTarget.elements.namedItem("news-email").value.trim();
                try {
                  await subscribeNewsletter(email);
                  setNewsNotice("Thank you, you're signed up.");
                  setNewsOptIn(false);
                  e.target.reset();
                } catch (err) {
                  setNewsNotice(err.message);
                }
              }}
            >
              <input
                type="email"
                name="news-email"
                required
                className="sftr__input"
                placeholder="Email Address"
                aria-label="Email Address"
              />
              <button type="submit" className="sftr__send" aria-label="Subscribe">
                <Icon name="arrowRight" size={15} />
              </button>
            </form>
            <label className="sftr__optin">
              <input type="checkbox" checked={newsOptIn} onChange={(e) => setNewsOptIn(e.target.checked)} />
              <span>{NEWSLETTER_CONSENT}</span>
            </label>
            {newsNotice && (
              <p className="sftr__news-text" role="status">
                {newsNotice}
              </p>
            )}
          </div>
        </div>

        <div className="sftr__bottom">
          <p className="sftr__copy">
            © {new Date().getFullYear()} REIFGO Ltd. Registered in England &amp; Wales. London
            Headquarters.
          </p>
          <div className="sftr__legal-links">
            <FooterLink label="Cookies" className="sftr__link" />
            <FooterLink label="Investment Disclaimer" className="sftr__link" />
          </div>
        </div>
      </div>
    </footer>
  );
}
