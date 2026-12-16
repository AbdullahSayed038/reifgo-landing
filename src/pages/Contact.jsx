import { useEffect } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import PageHero from "../components/PageHero.jsx";
import ContactDetails from "../components/ContactDetails.jsx";
import PageCta from "../components/PageCta.jsx";
import { CONTACT_PAGE } from "../content/briefPages.js";
import { initReveal } from "../lib/reveal.js";

/** Contact: phone, WhatsApp, email, office and the contact form. */
export default function ContactPage() {
  useEffect(() => initReveal(), []);

  return (
    <>
      <Header active="" />
      <main>
        <PageHero {...CONTACT_PAGE.hero} />
        <ContactDetails />
        <PageCta title="Looking for the right investment opportunity?" lead="Visit the REIFGO app." showStores />
      </main>
      <Footer />
    </>
  );
}
