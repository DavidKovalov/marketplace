import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserById } from "../api/usersApi";
import { AuthContext } from "../context/AuthContext";
import ReviewList from "../components/ReviewList";
import "../styles/SellerProfile.css";

function SellerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getUserById(id)
      .then((res) => setSeller(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="seller-loading">Завантаження...</p>;
  if (notFound) return <p className="seller-loading">Продавця не знайдено</p>;

  const sellerId = Number(id);
  const currentUserId = user ? user.id : null;
  const isOwn = currentUserId === sellerId;

  return (
    <div className="seller-profile-container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Назад
      </button>

      <div className="seller-card">
        <div className="seller-avatar">
          {seller.name.charAt(0).toUpperCase()}
        </div>
        <div className="seller-info">
          <h2>{seller.name}</h2>
          {seller.phone && (
            <p>
              <span className="info-label">Телефон:</span> {seller.phone}
            </p>
          )}
          <p>
            <span className="info-label">Email:</span> {seller.email}
          </p>
        </div>
      </div>

      {!user && (
        <div className="login-notice">
          <p>
            Щоб залишити відгук,{" "}
            <span className="link" onClick={() => navigate("/login")}>
              увійдіть в систему
            </span>
          </p>
        </div>
      )}

      {isOwn && (
        <div className="own-profile-notice">
          Це ваш профіль — ви не можете залишати відгуки про себе
        </div>
      )}

      <ReviewList
        sellerId={sellerId}
        currentUserId={currentUserId}
      />
    </div>
  );
}

export default SellerProfile;