import { useEffect, useState } from "react";
import { getReviews, addReview } from "../api/reviewsApi";

/* ---------- зірки тільки для читання ---------- */
function StarDisplay({ value }) {
  return (
    <div className="star-display">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={`star-static ${s <= value ? "lit" : ""}`}>★</span>
      ))}
    </div>
  );
}

/* ---------- інтерактивні зірки для вибору ---------- */
function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <div
      className="star-picker"
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={`star-pick ${s <= active ? "lit" : ""} ${s === active ? "pulse" : ""}`}
          onMouseEnter={() => setHovered(s)}
          onClick={() => onChange(s)}
          title={["", "Погано", "Нижче середнього", "Нормально", "Добре", "Відмінно"][s]}
        >
          ★
        </span>
      ))}
      {active > 0 && (
        <span className="star-label">
          {["", "Погано", "Нижче середнього", "Нормально", "Добре", "Відмінно"][active]}
        </span>
      )}
    </div>
  );
}

/* ---------- головний компонент ---------- */
function ReviewList({ sellerId, currentUserId }) {
  const [reviews, setReviews]   = useState([]);
  const [rating, setRating]     = useState(0);
  const [comment, setComment]   = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");

  useEffect(() => { load(); }, [sellerId]);

  const load = async () => {
    try {
      const res = await getReviews(sellerId);
      setReviews(res.data);
    } catch (e) { console.error(e); }
  };

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const canReview = currentUserId && currentUserId !== sellerId;

  const handleSubmit = async () => {
    if (!rating)        return setError("Виберіть оцінку");
    if (!comment.trim()) return setError("Напишіть коментар");
    setError("");
    setSubmitting(true);
    try {
      await addReview({ seller_id: sellerId, rating, comment });
      setRating(0);
      setComment("");
      setSuccess("Відгук додано!");
      load();
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Помилка при додаванні відгуку");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reviews-section">

      {/* заголовок + середня оцінка */}
      <div className="reviews-header">
        <h3>Оцінка продавця</h3>
        {avg && (
          <div className="avg-rating">
            <span className="avg-number">{avg}</span>
            <StarDisplay value={Math.round(avg)} />
            <span className="reviews-count">
              ({reviews.length} відгук{reviews.length === 1 ? "" : "ів"})
            </span>
          </div>
        )}
      </div>

      {/* форма відгуку */}
      {canReview && (
        <div className="review-form">
          <h4>Залишити відгук</h4>
          <StarPicker value={rating} onChange={setRating} />
          <textarea
            className="review-textarea"
            placeholder="Ваш коментар..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
          />
          {error   && <p className="review-error">{error}</p>}
          {success && <p className="review-success">{success}</p>}
          <button
            className="review-submit-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Надсилаємо..." : "Надіслати відгук"}
          </button>
        </div>
      )}

      {/* список відгуків */}
      <div className="reviews-list">
        {reviews.length === 0 ? (
          <p className="no-reviews">Відгуків поки немає</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="review-item">
              <div className="review-top">
                <StarDisplay value={r.rating} />
                <span className="review-date">
                  {new Date(r.created_at).toLocaleDateString("uk-UA")}
                </span>
              </div>
              <p className="review-comment">{r.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ReviewList;