import { useEffect } from "react";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import PageHero from "../components/PageHero.jsx";
import InfoCards from "../components/InfoCards.jsx";
import PageCta from "../components/PageCta.jsx";
import { INVESTORS } from "../content/briefPages.js";
import { initReveal } from "../lib/reveal.js";

/** For Investors and Buyers: how REIFGO works, and the way into the app. */
export default function InvestorsPage() {
  useEffect(() => initReveal(), []);

  return (
    <>
      <Header active="" />
      <main>
        <PageHero {...INVESTORS.hero} />
        <InfoCards {...INVESTORS.howWeWork} soft />
        <PageCta {...INVESTORS.cta} showStores />
      </main>
      <Footer />
    </>
  );
}
