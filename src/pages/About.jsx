import { useEffect } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import PageHero from "../components/PageHero.jsx";
import About from "../components/About.jsx";
import InfoCards from "../components/InfoCards.jsx";
import PageCta from "../components/PageCta.jsx";
import { ABOUT } from "../content/briefPages.js";
import { LICENCE } from "../lib/siteLinks.js";
import { initReveal } from "../lib/reveal.js";

/** About REIFGO: story, vision, mission and values, and trust signals. */
export default function AboutPage() {
  useEffect(() => initReveal(), []);
  const trustCards = ABOUT.trust.cards.map((card) =>
    card.title === "Licence" && LICENCE ? { ...card, body: LICENCE } : card,
  );

  return (
    <>
      <Header active="" />
      <main>
        <PageHero {...ABOUT.hero} />
        <InfoCards {...ABOUT.story} soft />
        <About />
        <InfoCards {...ABOUT.trust} cards={trustCards} soft />
        <PageCta title="Looking for the right investment opportunity?" lead="Visit the REIFGO app." showStores />
      </main>
      <Footer />
    </>
  );
}
