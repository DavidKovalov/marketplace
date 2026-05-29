import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CarDetails from "./pages/CarDetails";
import EditCar from "./pages/EditCar";
import AddCar from "./pages/AddCar";
import Profile from "./pages/Profile";
import Messages from "./pages/Messages";
import AllMessages from "./pages/AllMessages";
import SellerProfile from "./pages/SellerProfile";
import "./styles/App.css";

import Navbar from "./components/Navbar";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/cars/:id" element={<CarDetails />} />
        <Route path="/edit-car/:id" element={<EditCar />} />
        <Route path="/add-car" element={<AddCar />} />
        <Route path="/messages" element={<AllMessages />} />
        <Route path="/messages/:id" element={<Messages />} />
        <Route path="/seller/:id" element={<SellerProfile />} />
      </Routes>
    </>
  );
}

export default App;