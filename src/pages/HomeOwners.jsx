import { useEffect } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import PageHero from "../components/PageHero.jsx";
import InfoCards from "../components/InfoCards.jsx";
import PageCta from "../components/PageCta.jsx";
import { HOME_OWNERS } from "../content/briefPages.js";
import { initReveal } from "../lib/reveal.js";

/** For Home Owners: selling or leasing, with the valuation request form. */
export default function HomeOwnersPage() {
  useEffect(() => initReveal(), []);

  return (
    <>
      <Header active="" />
      <main>
        <PageHero {...HOME_OWNERS.hero} />
        <InfoCards {...HOME_OWNERS.services} soft />
        <PageCta {...HOME_OWNERS.cta} />
      </main>
      <Footer />
    </>
  );
}
