import { useEffect, useState } from "react";
import axios from "axios";
import ReviewList from "../components/ReviewList";
import { useNavigate } from "react-router-dom";

function Profile() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [cars, setCars] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    axios
      .get(`http://localhost:5000/api/cars`)
      .then((res) => {
        const myCars = res.data.filter((car) => car.user_id === user.id);
        setCars(myCars);
      })
      .catch((err) => console.log(err));
  }, []);

  if (!user) {
    return <p style={{ textAlign: "center", marginTop: "80px", color: "#adb5bd" }}>Ви не увійшли в систему</p>;
  }

  const initials = user.name
    ? user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <div className="profile-page">

      {/* ── HERO CARD ── */}
      <div className="profile-hero-card">
        <div className="profile-hero-bg" />
        <div className="profile-hero-body">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">{initials}</div>
          </div>
          <div className="profile-hero-info">
            <h1 className="profile-fullname">{user.name}</h1>
            <span className="profile-role-badge">Продавець</span>
          </div>
          <div className="profile-stats-row">
            <div className="profile-stat">
              <span className="profile-stat-val">{cars.length}</span>
              <span className="profile-stat-label">Оголошень</span>
            </div>
            <div className="profile-stat-divider" />
            <div className="profile-stat">
              <span className="profile-stat-val">✉</span>
              <span className="profile-stat-label">{user.email}</span>
            </div>
            {user.phone && (
              <>
                <div className="profile-stat-divider" />
                <div className="profile-stat">
                  <span className="profile-stat-val">📞</span>
                  <span className="profile-stat-label">{user.phone}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── REVIEWS ── */}
      <div className="profile-section-card">
        <ReviewList sellerId={user.id} currentUserId={null} />
      </div>

      {/* ── MY CARS ── */}
      <div className="profile-section-card">
        <div className="profile-section-head">
          <span className="profile-section-icon">🚗</span>
          <h2>Мої оголошення</h2>
          <span className="profile-count-badge">{cars.length}</span>
        </div>

        {cars.length === 0 ? (
          <div className="profile-empty">
            <span>🔍</span>
            <p>У вас поки немає оголошень</p>
            <button className="form-submit" style={{ marginTop: "12px", width: "auto", padding: "10px 24px" }}
              onClick={() => navigate("/add-car")}>
              + Додати авто
            </button>
          </div>
        ) : (
          <div className="profile-cars-grid">
            {cars.map((car) => (
              <div className="profile-car-item" key={car.id} onClick={() => navigate(`/cars/${car.id}`)}>
                <div className="profile-car-icon">🚘</div>
                <div className="profile-car-info">
                  <h3>{car.brand} {car.model}</h3>
                  <div className="profile-car-meta">
                    <span>📅 {car.year}</span>
                    <span>🛣 {car.mileage?.toLocaleString()} км</span>
                    <span className="profile-car-price">💰 {car.price?.toLocaleString()} $</span>
                  </div>
                </div>
                <span className="profile-car-arrow">›</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
