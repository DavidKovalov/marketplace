import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCarImages } from "../api/imagesApi";

const BASE_URL = "";

function CarCard({ car }) {
  const navigate = useNavigate();
  const [thumb, setThumb] = useState(null);

  useEffect(() => {
    getCarImages(car.id)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setThumb(`${BASE_URL}${res.data[0].url}`);
        }
      })
      .catch(() => {});
  }, [car.id]);

  return (
    <div
      className="car-card"
      onClick={() => navigate(`/cars/${car.id}`)}
      style={{ cursor: "pointer" }}
    >
      {thumb ? (
        <img
          src={thumb}
          alt={`${car.brand} ${car.model}`}
          className="car-card-img"
        />
      ) : (
        <div className="car-card-no-img">📷 Немає фото</div>
      )}
      <h3>{car.brand} {car.model}</h3>
      <p>📅 {car.year} р.</p>
      <p>🛣 {car.mileage?.toLocaleString()} км</p>
      {car.fuel_type && <p>⛽ {car.fuel_type}</p>}
      <p className="car-card-price">{car.price?.toLocaleString()} $</p>
      <span className="car-card-link">Детальніше →</span>
    </div>
  );
}

export default CarCard;