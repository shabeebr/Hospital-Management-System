/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useContext, useEffect } from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Pages/Home";
import Appointment from "./Pages/Appointment";
import AboutUs from "./Pages/AboutUs";
import Register from "./Pages/Register";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { Context } from "./main";
import Login from "./Pages/Login";
import MyAppointments from "./Pages/MyAppointments";
const App = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } =
    useContext(Context);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(
          "http://localhost:4000/api/v1/user/patient/me",
          {
            withCredentials: true,
          }
        );
        setIsAuthenticated(true);
        setUser(response.data.user);
      } catch (err) {
        try {
          const docResponse = await axios.get(
            "http://localhost:4000/api/v1/user/doctor/me",
            {
              withCredentials: true,
            }
          );
          setIsAuthenticated(true);
          setUser(docResponse.data.user);
        } catch (docErr) {
          setIsAuthenticated(false);
          setUser({});
        }
      }
    };
    fetchUser();
  }, [isAuthenticated]);

  const AdminRedirect = () => {
    useEffect(() => {
      window.location.href = "http://localhost:5174";
    }, []);
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
        <h2>Redirecting to Admin Dashboard...</h2>
      </div>
    );
  };

  return (
    <>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminRedirect />} />
          <Route path="/my-appointments" element={isAuthenticated ? <MyAppointments /> : <Login />} />
        </Routes>
        <Footer />
        <ToastContainer position="top-center" />
      </Router>
    </>
  );
};

export default App;