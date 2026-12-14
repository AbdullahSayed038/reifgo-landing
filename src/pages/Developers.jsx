import { useEffect } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import PageHero from "../components/PageHero.jsx";
import InfoCards from "../components/InfoCards.jsx";
import PageCta from "../components/PageCta.jsx";
import { DEVELOPERS } from "../content/briefPages.js";
import { initReveal } from "../lib/reveal.js";

/** For Developers: how REIFGO reaches clients, and a meeting request. */
export default function DevelopersPage() {
  useEffect(() => initReveal(), []);

  return (
    <>
      <Header active="" />
      <main>
        <PageHero {...DEVELOPERS.hero} />
        <InfoCards {...DEVELOPERS.channels} soft />
        <PageCta {...DEVELOPERS.cta} />
      </main>
      <Footer />
    </>
  );
}
