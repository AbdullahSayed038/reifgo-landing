import ContentPlaceholder from "./ContentPlaceholder.jsx";
import { APP_STORE_URL, PLAY_STORE_URL, APP_WEB_URL } from "../lib/siteLinks.js";
import "./StoreButtons.css";

const STORES = [
  { label: "App Store", url: APP_STORE_URL },
  { label: "Google Play", url: PLAY_STORE_URL },
];

/**
 * App Store and Google Play buttons (Syed's brief). Until the app is
 * published, the store links are empty and a placeholder says so; the web
 * app link always works.
 */
export default function StoreButtons() {
  const live = STORES.filter((store) => store.url);

  return (
    <div className="stores">
      {live.map((store) => (
        <a key={store.label} className="btn btn--lg" href={store.url} target="_blank" rel="noopener noreferrer">
          {store.label}
        </a>
      ))}
      <a className="btn btn--lg btn--ghost" href={APP_WEB_URL} target="_blank" rel="noopener noreferrer">
        Open the REIFGO app
      </a>
      {live.length < STORES.length && (
        <ContentPlaceholder>App Store and Google Play links, and the official store badges, once the app is published.</ContentPlaceholder>
      )}
    </div>
  );
}
