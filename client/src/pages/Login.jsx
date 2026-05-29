import { useState, useContext } from "react";
import { loginUser } from "../api/usersApi";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const { login }               = useContext(AuthContext);
  const navigate                = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await loginUser({ email, password });
      localStorage.setItem("token", res.data.token);
      login(res.data.user);
      navigate("/");
    } catch {
      setError("Невірний email або пароль");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>З поверненням 👋</h2>
        <p className="auth-subtitle">Увійдіть у свій акаунт</p>

        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Пароль</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="review-error" style={{marginBottom:"8px"}}>{error}</p>}
          <button type="submit">Увійти</button>
        </form>

        <p className="auth-footer">
          Немає акаунту?{" "}
          <Link to="/register">Зареєструватись</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;