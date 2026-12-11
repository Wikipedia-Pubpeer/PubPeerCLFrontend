import { sanitizeHtml, formatDate } from "../utils/sanitize";

const COLORS = ["#1b7f5c", "#2563eb", "#9333ea", "#d97706", "#dc2626", "#0891b2", "#4d7c0f", "#be185d"];
const colorFor = (s = "") => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return COLORS[h % COLORS.length];
};

export default function CommentBody({ comment, number }) {
  const name = comment.anon_user || "anonymous";
  return (
    <div className="pp-comment">
      <div className="pp-avatar" style={{ background: colorFor(name) }} aria-hidden="true">
        {name.slice(0, 2).toUpperCase()}
      </div>
      <article className={`pp-comment-card ${comment.is_from_author ? "is-author" : ""}`}>
        <header className="pp-comment-head">
          <strong className="pp-comment-user">{name}</strong>
          {comment.is_from_author ? (
            <span className="pp-pill pp-pill-author">Author</span>
          ) : (
            <span className="pp-pill">Anonymous</span>
          )}
          <span className="pp-muted pp-small">{formatDate(comment.comment_timestamp)}</span>
          {number !== undefined && <span className="pp-muted pp-small">#{number}</span>}
        </header>
        <div
          className="pp-comment-html"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(comment.html) }}
        />
      </article>
    </div>
  );
}
