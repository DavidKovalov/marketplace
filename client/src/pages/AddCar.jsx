import { useState } from "react";
import { createCar } from "../api/carsApi";
import { uploadCarImages } from "../api/imagesApi";
import { useNavigate } from "react-router-dom";

function AddCar() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    brand: "", model: "", year: "", mileage: "",
    fuel_type: "", transmission: "", engine_volume: "", price: "", description: ""
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const removePreview = (idx) => {
    const newFiles = images.filter((_, i) => i !== idx);
    const newPreviews = previews.filter((_, i) => i !== idx);
    setImages(newFiles);
    setPreviews(newPreviews);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createCar(form);
      const carId = res.data.id;
      if (images.length > 0) {
        await uploadCarImages(carId, images);
      }
      navigate("/");
    } catch {
      alert("Помилка додавання");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      {/* Hero банер */}
      <div className="addcar-hero">
        <div className="addcar-hero-overlay">
          <span className="addcar-hero-icon">🚗</span>
          <h1 className="addcar-hero-title">Додати авто</h1>
          <p className="addcar-hero-sub">Опублікуйте оголошення — і тисячі покупців побачать вашу пропозицію</p>
        </div>
      </div>

      <div className="form-card addcar-form-card">
        <div className="form-body">
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Марка</label>
                <input name="brand" placeholder="BMW" onChange={handle} required />
              </div>
              <div className="form-field">
                <label>Модель</label>
                <input name="model" placeholder="X5" onChange={handle} required />
              </div>
              <div className="form-field">
                <label>Рік</label>
                <input name="year" type="number" placeholder="2020" onChange={handle} required />
              </div>
              <div className="form-field">
                <label>Пробіг (км)</label>
                <input name="mileage" type="number" placeholder="50000" onChange={handle} />
              </div>
              <div className="form-field">
                <label>Паливо</label>
                <input name="fuel_type" placeholder="Бензин / Дизель" onChange={handle} />
              </div>
              <div className="form-field">
                <label>КПП</label>
                <input name="transmission" placeholder="Автомат / Механіка" onChange={handle} />
              </div>
              <div className="form-field">
                <label>Об'єм двигуна</label>
                <input name="engine_volume" placeholder="2.0" onChange={handle} />
              </div>
              <div className="form-field">
                <label>Ціна ($)</label>
                <input name="price" type="number" placeholder="15000" onChange={handle} required />
              </div>
              <div className="form-field full">
                <label>Опис</label>
                <textarea name="description" placeholder="Детальний опис авто — стан, комплектація, особливості..." onChange={handle} rows={4} />
              </div>

              {/* Завантаження фото */}
              <div className="form-field full">
                <label>Фотографії</label>
                <div className="photo-upload-area">
                  <input
                    type="file"
                    id="car-images"
                    accept="image/*"
                    multiple
                    onChange={handleImages}
                    style={{ display: "none" }}
                  />
                  <label htmlFor="car-images" className="photo-upload-btn">
                    📷 Додати фото
                  </label>
                  {images.length > 0 && (
                    <span className="photo-count">{images.length} фото вибрано</span>
                  )}
                </div>

                {previews.length > 0 && (
                  <div className="photo-previews">
                    {previews.map((src, i) => (
                      <div className="photo-preview-item" key={i}>
                        <img src={src} alt={`preview-${i}`} />
                        <button type="button" className="photo-remove" onClick={() => removePreview(i)}>✕</button>
                        {i === 0 && <span className="photo-main-badge">Головне</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="form-submit" disabled={loading}>
              {loading ? "⏳ Публікуємо..." : "🚀 Опублікувати оголошення"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddCar;
