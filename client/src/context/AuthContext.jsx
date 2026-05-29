import { createContext, useState } from "react";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  const login = (userData) => {
    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  const logout = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("token"); // додай цей рядок
  setUser(null);
};

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuth: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}