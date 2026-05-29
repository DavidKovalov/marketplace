import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCar, updateCar } from "../api/carsApi";

function EditCar() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    brand: "",
    model: "",
    year: "",
    mileage: "",
    fuel_type: "",
    transmission: "",
    engine_volume: "",
    price: "",
    description: ""
  });

  useEffect(() => {
    loadCar();
  }, []);

  const loadCar = async () => {
    const res = await getCar(id);
    setForm(res.data);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    await updateCar(id, form);

    alert("Авто оновлено");

    navigate(`/cars/${id}`);
  };

  return (
    <div className="form-page">
      <div className="form-card editcar-card">
        <div className="editcar-header">
          <span className="editcar-icon">✏️</span>
          <h2 className="editcar-title">Редагування заявки</h2>
          <p className="editcar-sub">Оновіть інформацію про ваш автомобіль</p>
        </div>
        <div className="form-body">
          <form onSubmit={submit} className="editcar-form">
            <div className="form-grid">
              <div className="form-field">
                <label>Марка</label>
                <input name="brand" value={form.brand || ""} onChange={handleChange} placeholder="BMW" />
              </div>
              <div className="form-field">
                <label>Модель</label>
                <input name="model" value={form.model || ""} onChange={handleChange} placeholder="X5" />
              </div>
              <div className="form-field">
                <label>Рік</label>
                <input name="year" value={form.year || ""} onChange={handleChange} placeholder="2020" />
              </div>
              <div className="form-field">
                <label>Пробіг (км)</label>
                <input name="mileage" value={form.mileage || ""} onChange={handleChange} placeholder="50000" />
              </div>
              <div className="form-field">
                <label>Паливо</label>
                <input name="fuel_type" value={form.fuel_type || ""} onChange={handleChange} placeholder="Бензин / Дизель" />
              </div>
              <div className="form-field">
                <label>КПП</label>
                <input name="transmission" value={form.transmission || ""} onChange={handleChange} placeholder="Автомат / Механіка" />
              </div>
              <div className="form-field">
                <label>Об'єм двигуна</label>
                <input name="engine_volume" value={form.engine_volume || ""} onChange={handleChange} placeholder="2.0" />
              </div>
              <div className="form-field">
                <label>Ціна ($)</label>
                <input name="price" value={form.price || ""} onChange={handleChange} placeholder="15000" />
              </div>
              <div className="form-field full">
                <label>Опис</label>
                <textarea name="description" value={form.description || ""} onChange={handleChange} rows={4} placeholder="Опис авто..." />
              </div>
            </div>
            <div className="editcar-actions">
              <button type="submit" className="form-submit">💾 Зберегти зміни</button>
              <button type="button" className="btn-ghost" onClick={() => navigate(`/cars/${id}`)}>Скасувати</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditCar;