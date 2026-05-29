import { useState } from "react";
import { registerUser } from "../api/usersApi";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await registerUser(form);
      alert("Реєстрація успішна! Тепер увійдіть.");
      navigate("/login");
    } catch {
      setError("Помилка реєстрації. Спробуйте ще раз.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>Створити акаунт</h2>
        <p className="auth-subtitle">Приєднуйтесь до CarMarket</p>

        <form onSubmit={submit}>
          <div className="field">
            <label>Ім'я</label>
            <input name="name" placeholder="Іван Петренко" onChange={handle} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input name="email" type="email" placeholder="you@example.com" onChange={handle} required />
          </div>
          <div className="field">
            <label>Телефон</label>
            <input name="phone" placeholder="+380 XX XXX XX XX" onChange={handle} />
          </div>
          <div className="field">
            <label>Пароль</label>
            <input name="password" type="password" placeholder="••••••••" onChange={handle} required />
          </div>
          {error && <p className="review-error" style={{marginBottom:"8px"}}>{error}</p>}
          <button type="submit">Зареєструватись</button>
        </form>

        <p className="auth-footer">
          Вже є акаунт?{" "}
          <Link to="/login">Увійти</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;