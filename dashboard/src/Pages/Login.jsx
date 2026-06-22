import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const Login = () => {
  const { isAuthenticated, setIsAuthenticated, setRole } = useContext(Context);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleInput, setRoleInput] = useState("Admin");

  const navigateTo = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:4000/api/v1/user/login",
        { email, password, role: roleInput },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(response.data.message);
      setIsAuthenticated(true);
      setRole(roleInput);
      navigateTo("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/" />;
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <img src="/logo.png" alt="logo" className="login-logo" />
        <h2>Dashboard Access</h2>
        <p>ZeeCare Hospital Management System</p>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <select value={roleInput} onChange={(e) => setRoleInput(e.target.value)}>
            <option value="Admin">Admin</option>
            <option value="Doctor">Doctor</option>
          </select>
          <button type="submit">Login to Dashboard</button>
          
          <div style={{ marginTop: "16px" }}>
            <Link to="/admin/register" style={{ color: "var(--primary-color)", textDecoration: "none", fontWeight: "500" }}>
              Register First Admin Account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
