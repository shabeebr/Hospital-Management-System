import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../main";
import { FaUserMd, FaUsers, FaEnvelope, FaSignOutAlt, FaHome, FaUser, FaUserCheck, FaComments } from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";

const Sidebar = () => {
  const { isAuthenticated, setIsAuthenticated, role, setRole, setUser } = useContext(Context);
  const navigateTo = useNavigate();

  const handleLogout = async () => {
    const logoutUrl =
      role === "Admin"
        ? "http://localhost:4000/api/v1/user/admin/logout"
        : "http://localhost:4000/api/v1/user/doctor/logout";

    try {
      const res = await axios.get(logoutUrl, { withCredentials: true });
      toast.success(res.data.message);
      setIsAuthenticated(false);
      setUser({});
      setRole("");
      navigateTo("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to logout");
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="sidebar">
      <div className="logo-section">
        <img src="/logo.png" alt="logo" className="sidebar-logo" />
        <span className="logo-text">ZeeCare</span>
      </div>
      <nav className="nav-menu">
        <Link to="/" className="nav-item">
          <FaHome className="nav-icon" />
          <span>Dashboard</span>
        </Link>

        {role === "Admin" && (
          <>
            <Link to="/doctor/addnew" className="nav-item">
              <FaUserMd className="nav-icon" />
              <span>Add Doctor</span>
            </Link>
            <Link to="/doctors/approve" className="nav-item">
              <FaUserCheck className="nav-icon" />
              <span>Approve Doctors</span>
            </Link>
            <Link to="/admin/addnew" className="nav-item">
              <FaUsers className="nav-icon" />
              <span>Add Admin</span>
            </Link>
            <Link to="/messages" className="nav-item">
              <FaEnvelope className="nav-icon" />
              <span>Messages</span>
            </Link>
          </>
        )}

        {role === "Doctor" && (
          <>
            <Link to="/profile" className="nav-item">
              <FaUser className="nav-icon" />
              <span>Profile</span>
            </Link>
            <Link to="/chats" className="nav-item">
              <FaComments className="nav-icon" />
              <span>My Chats</span>
            </Link>
          </>
        )}
      </nav>
      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <FaSignOutAlt className="nav-icon" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
