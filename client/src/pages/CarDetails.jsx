import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCar, deleteCar } from "../api/carsApi";
import { getCarImages, uploadCarImages, deleteImage } from "../api/imagesApi";
import { AuthContext } from "../context/AuthContext";
import "../styles/CarDetails.css";

function CarDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [car, setCar] = useState(null);
  const [images, setImages] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadCar();
    loadImages();
  }, [id]);

  const loadCar = async () => {
    const res = await getCar(id);
    setCar(res.data);
  };

  const loadImages = async () => {
    try {
      const res = await getCarImages(id);
      setImages(res.data);
      setActiveImg(0);
    } catch {
      setImages([]);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Видалити авто?")) return;
    await deleteCar(id);
    alert("Авто видалено");
    navigate("/");
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      await uploadCarImages(id, files);
      await loadImages();
    } catch {
      alert("Помилка завантаження");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imgId) => {
    if (!window.confirm("Видалити фото?")) return;
    await deleteImage(imgId);
    const updated = images.filter(i => i.id !== imgId);
    setImages(updated);
    setActiveImg(0);
  };

  if (!car) return <p style={{ textAlign: "center", marginTop: "80px", color: "var(--text3)" }}>Завантаження...</p>;

  const isOwner = user && car.user_id === user.id;

  const BASE_URL = "";

  const specs = [
    { label: "Рік",    value: car.year },
    { label: "Пробіг", value: `${car.mileage?.toLocaleString()} км` },
    { label: "Паливо", value: car.fuel_type },
    { label: "КПП",    value: car.transmission },
    { label: "Об'єм",  value: car.engine_volume },
  ];

  return (
    <div className="cd-page">
      <div className="cd-layout">

        {/* ─── ЛІВА КОЛОНКА — інформація ─── */}
        <div className="cd-info">
          <div className="car-details-card">
            <h2>{car.brand} {car.model}</h2>
            <div className="car-price-badge">{car.price?.toLocaleString()} $</div>

            {specs.map(s => s.value && (
              <div className="car-spec" key={s.label}>
                <span>{s.label}</span>
                <span>{s.value}</span>
              </div>
            ))}

            {car.description && (
              <p style={{ marginTop: "16px", color: "#6c757d", lineHeight: 1.7, fontSize: "0.92rem" }}>
                {car.description}
              </p>
            )}
          </div>

          <div className="car-details-card">
            <h3 style={{ marginBottom: "12px", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "#adb5bd" }}>
              Продавець
            </h3>
            <p>
              <span
                className="seller-link"
                onClick={() => navigate(`/seller/${car.user_id}`)}
              >
                👤 {car.seller_name}
              </span>
            </p>
            {car.phone && <p style={{ color: "#6c757d", marginTop: "6px" }}>{car.phone}</p>}

            <div className="car-actions">
              {user && !isOwner && (
                <button className="btn-primary" onClick={() => navigate(`/messages/${car.user_id}`)}>
                  💬 Написати продавцю
                </button>
              )}
              {isOwner && (
                <>
                  <button className="btn-ghost" onClick={() => navigate(`/edit-car/${id}`)}>
                    ✏️ Редагувати
                  </button>
                  <button className="btn-danger" onClick={handleDelete}>
                    🗑 Видалити
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ─── ПРАВА КОЛОНКА — фотографії ─── */}
        <div className="cd-gallery">
          <div className="car-details-card cd-gallery-card">
            <h3 className="cd-gallery-title">Фотографії</h3>

            {images.length === 0 ? (
              <div className="cd-no-photo">
                <span>📷</span>
                <p>Фотографії відсутні</p>
              </div>
            ) : (
              <>
                {/* Головне фото */}
                <div className="cd-main-photo">
                  <img
                    src={`${BASE_URL}${images[activeImg]?.url}`}
                    alt={`${car.brand} ${car.model}`}
                  />
                  {isOwner && (
                    <button
                      className="cd-del-photo"
                      onClick={() => handleDeleteImage(images[activeImg].id)}
                      title="Видалити фото"
                    >✕</button>
                  )}
                  {images.length > 1 && (
                    <>
                      <button
                        className="cd-arrow cd-arrow-left"
                        onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                      >‹</button>
                      <button
                        className="cd-arrow cd-arrow-right"
                        onClick={() => setActiveImg(i => (i + 1) % images.length)}
                      >›</button>
                    </>
                  )}
                  <div className="cd-photo-counter">{activeImg + 1} / {images.length}</div>
                </div>

                {/* Мініатюри */}
                {images.length > 1 && (
                  <div className="cd-thumbs">
                    {images.map((img, idx) => (
                      <div
                        key={img.id}
                        className={`cd-thumb ${idx === activeImg ? "active" : ""}`}
                        onClick={() => setActiveImg(idx)}
                      >
                        <img src={`${BASE_URL}${img.url}`} alt="" />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Кнопка завантаження для власника */}
            {isOwner && (
              <div className="cd-upload">
                <label className="cd-upload-btn">
                  {uploading ? "Завантаження..." : "📎 Додати фото"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUpload}
                    style={{ display: "none" }}
                    disabled={uploading}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default CarDetails;