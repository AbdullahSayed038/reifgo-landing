import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

/** Any unknown address: header, one line, a way home (audit REIFGO-WEB-02). */
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="section" style={{ minHeight: "50vh", display: "grid", placeItems: "center" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <p className="eyebrow">Page not found</p>
          <h1 className="heading h2" style={{ marginTop: "0.75rem" }}>This page doesn't exist</h1>
          <p style={{ marginTop: "1rem" }}>The link may be old or mistyped.</p>
          <Link className="btn" to="/" style={{ marginTop: "2rem", display: "inline-flex" }}>
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
