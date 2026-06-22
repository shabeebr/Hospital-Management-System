import React, { useContext, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Context } from "./main";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// CSS files
import "./App.css";

// Components
import Sidebar from "./components/Sidebar";

// Pages
import Login from "./Pages/Login";
import Dashboard from "./Pages/Dashboard";
import AddNewDoctor from "./Pages/AddNewDoctor";
import AddNewAdmin from "./Pages/AddNewAdmin";
import Messages from "./Pages/Messages";
import Profile from "./Pages/Profile";
import DoctorsApproval from "./Pages/DoctorsApproval";
import DoctorChats from "./Pages/DoctorChats";

const App = () => {
  const { isAuthenticated, setIsAuthenticated, setUser, role, setRole } = useContext(Context);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Try admin authentication first
        const adminRes = await axios.get("http://localhost:4000/api/v1/user/admin/me", {
          withCredentials: true,
        });
        setIsAuthenticated(true);
        setUser(adminRes.data.user);
        setRole("Admin");
      } catch (err) {
        try {
          // Fallback to doctor authentication
          const doctorRes = await axios.get("http://localhost:4000/api/v1/user/doctor/me", {
            withCredentials: true,
          });
          setIsAuthenticated(true);
          setUser(doctorRes.data.user);
          setRole("Doctor");
        } catch (doctorErr) {
          setIsAuthenticated(false);
          setUser({});
          setRole("");
        }
      }
    };
    fetchUser();
  }, [isAuthenticated, setIsAuthenticated, setRole, setUser]);

  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className={isAuthenticated ? "main-content with-sidebar" : "main-content"}>
          <Routes>
            <Route
              path="/"
              element={
                isAuthenticated ? <Dashboard /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/login"
              element={
                !isAuthenticated ? <Login /> : <Navigate to="/" />
              }
            />
            <Route
              path="/doctor/addnew"
              element={
                isAuthenticated && role === "Admin" ? (
                  <AddNewDoctor />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route
              path="/admin/addnew"
              element={
                isAuthenticated && role === "Admin" ? (
                  <AddNewAdmin />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route
              path="/admin/register"
              element={<AddNewAdmin />}
            />
            <Route
              path="/doctors/approve"
              element={
                isAuthenticated && role === "Admin" ? (
                  <DoctorsApproval />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route
              path="/messages"
              element={
                isAuthenticated && role === "Admin" ? (
                  <Messages />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route
              path="/profile"
              element={
                isAuthenticated && role === "Doctor" ? (
                  <Profile />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route
              path="/chats"
              element={
                isAuthenticated && role === "Doctor" ? (
                  <DoctorChats />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
          </Routes>
        </main>
      </div>
      <ToastContainer position="top-center" />
    </Router>
  );
};

export default App;
