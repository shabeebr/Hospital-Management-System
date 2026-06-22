import React, { useContext, useEffect, useState, useRef } from "react";
import { Context } from "../main";
import axios from "axios";
import { toast } from "react-toastify";
import { FaCheck, FaTimes, FaTrash, FaCalendarCheck, FaUserMd, FaUserShield, FaClock } from "react-icons/fa";

const Dashboard = () => {
  const { role, user } = useContext(Context);
  const [appointments, setAppointments] = useState([]);
  const [doctorsCount, setDoctorsCount] = useState(0);
  const appointmentsRef = useRef([]);

  useEffect(() => {
    appointmentsRef.current = appointments;
  }, [appointments]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        let currentApps = [];
        if (role === "Admin") {
          // Fetch all appointments
          const appRes = await axios.get("http://localhost:4000/api/v1/appointment/getall", {
            withCredentials: true,
          });
          currentApps = appRes.data.appointments;
          setAppointments(currentApps);

          // Fetch doctors count
          const docRes = await axios.get("http://localhost:4000/api/v1/user/doctors", {
            withCredentials: true,
          });
          setDoctorsCount(docRes.data.doctors.length);
        } else if (role === "Doctor") {
          // Fetch doctor's specific appointments
          const appRes = await axios.get("http://localhost:4000/api/v1/appointment/doctor/appointments", {
            withCredentials: true,
          });
          currentApps = appRes.data.appointments;
          setAppointments(currentApps);
        }

        // Notify if new appointments are added
        if (appointmentsRef.current.length > 0 && currentApps.length > 0) {
          const newApps = currentApps.filter(
            (app) => !appointmentsRef.current.some((prev) => prev._id === app._id)
          );
          if (newApps.length > 0) {
            newApps.forEach((app) => {
              toast.info(`New Appointment booked: ${app.firstName} ${app.lastName}!`);
            });
          }
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch dashboard data");
      }
    };

    fetchDashboardData();

    // Set up 10-second polling for real-time updates
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, [role]);

  const handleUpdateStatus = async (appointmentId, status) => {
    try {
      const response = await axios.put(
        `http://localhost:4000/api/v1/appointment/update/${appointmentId}`,
        { status },
        { withCredentials: true }
      );
      toast.success(response.data.message);
      setAppointments((prev) =>
        prev.map((app) => (app._id === appointmentId ? { ...app, status } : app))
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    try {
      const response = await axios.delete(
        `http://localhost:4000/api/v1/appointment/delete/${appointmentId}`,
        { withCredentials: true }
      );
      toast.success(response.data.message);
      setAppointments((prev) => prev.filter((app) => app._id !== appointmentId));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete appointment");
    }
  };

  // Stats calculation
  const totalAppointments = appointments.length;
  const pendingCount = appointments.filter((app) => app.status === "Pending").length;
  const acceptedCount = appointments.filter((app) => app.status === "Accepted").length;
  const rejectedCount = appointments.filter((app) => app.status === "Rejected").length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.firstName || "User"}! 👋</h1>
        <p className="subtitle">
          Logged in as <strong>{role}</strong>
        </p>
      </div>

      {/* Stats Cards Row */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon-wrapper blue">
            <FaCalendarCheck />
          </div>
          <div className="stat-info">
            <h3>Total Appointments</h3>
            <p className="stat-number">{totalAppointments}</p>
          </div>
        </div>

        {role === "Admin" && (
          <div className="stat-card">
            <div className="stat-icon-wrapper purple">
              <FaUserMd />
            </div>
            <div className="stat-info">
              <h3>Registered Doctors</h3>
              <p className="stat-number">{doctorsCount}</p>
            </div>
          </div>
        )}

        <div className="stat-card">
          <div className="stat-icon-wrapper orange">
            <FaClock />
          </div>
          <div className="stat-info">
            <h3>Pending Appointments</h3>
            <p className="stat-number">{pendingCount}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper green">
            <FaCheck />
          </div>
          <div className="stat-info">
            <h3>Accepted</h3>
            <p className="stat-number">{acceptedCount}</p>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="appointments-section">
        <h2>{role === "Doctor" ? "My Assigned Appointments" : "All Appointments"}</h2>
        <div className="table-responsive">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                {role === "Admin" && <th>Doctor</th>}
                <th>Department</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length > 0 ? (
                appointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td>
                      <div className="patient-cell">
                        <span className="patient-name">
                          {appointment.firstName} {appointment.lastName}
                        </span>
                        <span className="patient-email">{appointment.email}</span>
                      </div>
                    </td>
                    <td>{appointment.appointment_date}</td>
                    {role === "Admin" && (
                      <td>
                        {appointment.doctor.firstName} {appointment.doctor.lastName}
                      </td>
                    )}
                    <td>{appointment.department}</td>
                    <td>
                      <span className={`status-badge ${appointment.status.toLowerCase()}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {appointment.status !== "Accepted" && (
                          <button
                            title="Accept"
                            className="btn-action accept"
                            onClick={() => handleUpdateStatus(appointment._id, "Accepted")}
                          >
                            <FaCheck />
                          </button>
                        )}
                        {appointment.status !== "Rejected" && (
                          <button
                            title="Reject"
                            className="btn-action reject"
                            onClick={() => handleUpdateStatus(appointment._id, "Rejected")}
                          >
                            <FaTimes />
                          </button>
                        )}
                        {role === "Admin" && (
                          <button
                            title="Delete"
                            className="btn-action delete"
                            onClick={() => handleDeleteAppointment(appointment._id)}
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={role === "Admin" ? 6 : 5} className="no-data">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
