// Copy for the pages Syed's brief asks for (Oct 26, "REIFGO Website and App –
// What We Expect"): About, For Developers, For Investors and Buyers, For Home
// Owners, Contact. Every line here is the brief's own wording or copy already
// on the site; anything REIFGO hasn't written yet is left out (`body` empty),
// and the page shows a "Content needed" placeholder in its place.
//
// Visual design: no Figma frames were available for these pages when they
// were built. They reuse the Services page's hero and closing frames and the
// site's tokens; check each against Syed's Figma before going live.

export const ABOUT = {
  hero: {
    eyebrow: "About REIFGO",
    title: "A unique, boutique real estate brokerage",
    lead: "Honest advice, whether you are a buyer, an investor, a developer or a home owner.",
  },
  story: {
    eyebrow: "Our story",
    title: "Who we are",
    cards: [
      { title: "Our story", needed: "REIFGO's story, in REIFGO's words." },
      { title: "Why we are different", needed: "Why REIFGO is different from other brokerages." },
    ],
  },
  trust: {
    eyebrow: "Trust",
    title: "Licensed and accredited",
    cards: [
      { title: "Licence", needed: "REIFGO's licence details (set LICENCE in src/lib/siteLinks.js)." },
      { title: "Accredited developers", needed: "Logos of accredited developers, with their permission." },
      { title: "Client testimonials", needed: "Client testimonials, once REIFGO has them." },
    ],
  },
};

export const DEVELOPERS = {
  hero: {
    eyebrow: "For Developers",
    title: "Reach the right clients",
    lead: "REIFGO helps Master Developers reach the right clients through our platform, events, roadshows, webinars and the annual forum.",
    actions: [{ label: "Request a meeting", intent: "developer_meeting" }],
  },
  channels: {
    eyebrow: "How we help",
    title: "Where your projects meet investors",
    cards: [
      { title: "The REIFGO platform", needed: "How developers' projects appear in the REIFGO app." },
      { title: "Local Investment Events", link: { label: "See events", to: "/events" } },
      { title: "International Roundtable Roadshows" },
      { title: "Corporate Roadshows" },
      { title: "Corporate Webinars" },
      { title: "Global Real Estate Investment Forum", link: { label: "About the forum", to: "/forum" } },
    ],
  },
  cta: {
    title: "Request a meeting",
    lead: "Tell us about your projects and our partnerships team will set up a meeting.",
    action: { label: "Request a meeting", intent: "developer_meeting" },
  },
};

export const INVESTORS = {
  hero: {
    eyebrow: "For Investors and Buyers",
    title: "Looking for the right investment opportunity?",
    lead: "Visit the REIFGO app.",
  },
  howWeWork: {
    eyebrow: "Investors and buyers",
    title: "How we work and what to expect",
    cards: [
      { title: "How we work", needed: "How REIFGO works with investors and buyers." },
      { title: "What to expect", needed: "What an investor or buyer can expect from REIFGO." },
    ],
  },
  cta: {
    title: "Looking for the right investment opportunity?",
    lead: "Visit the REIFGO app.",
  },
};

export const HOME_OWNERS = {
  hero: {
    eyebrow: "For Home Owners",
    title: "Sell or lease your property",
    lead: "Tell us about your property and a REIFGO advisor will come back with a valuation.",
    actions: [{ label: "Request a valuation", intent: "valuation" }],
  },
  services: {
    eyebrow: "How we help",
    title: "Sell or lease with REIFGO",
    cards: [
      { title: "Sell your property", needed: "How REIFGO helps home owners sell." },
      { title: "Lease your property", needed: "How REIFGO helps home owners lease." },
    ],
  },
  cta: {
    title: "Request a valuation",
    lead: "Tell us about your property and a REIFGO advisor will come back with a valuation.",
    action: { label: "Request a valuation", intent: "valuation" },
  },
};

export const CONTACT_PAGE = {
  hero: {
    eyebrow: "Contact",
    title: "Get in Touch",
    lead: "Send us a message and the right person at REIFGO will reply by email.",
    actions: [{ label: "Send a message", intent: "contact" }],
  },
};
