import "./ContentPlaceholder.css";

/**
 * Marks content REIFGO hasn't supplied yet, so a missing piece is visible in
 * review instead of filled with invented copy. Remove each one once the
 * approved text, image or link is in.
 */
export default function ContentPlaceholder({ children }) {
  return (
    <p className="placeholder" role="note">
      <span className="placeholder__label">Content needed</span>
      {children}
    </p>
  );
}
