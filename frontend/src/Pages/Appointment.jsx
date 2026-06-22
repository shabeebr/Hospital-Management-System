import React, { useContext, useEffect, useState, useRef } from "react";
import Hero from "../components/Hero";
import AppointmentForm from "../components/AppointmentForm";
import { Context } from "../main";
import axios from "axios";
import { toast } from "react-toastify";

const Appointment = () => {
  const { user } = useContext(Context);
  const isDoctor = user && user.role === "Doctor";
  const [appointments, setAppointments] = useState([]);
  const appointmentsRef = useRef([]);

  useEffect(() => {
    appointmentsRef.current = appointments;
  }, [appointments]);

  useEffect(() => {
    if (isDoctor) {
      const fetchAppointments = async () => {
        try {
          const res = await axios.get("http://localhost:4000/api/v1/appointment/doctor/appointments", {
            withCredentials: true,
          });
          const currentApps = res.data.appointments;
          setAppointments(currentApps);

          // Notify Doctor of new appointment
          if (appointmentsRef.current.length > 0 && currentApps.length > 0) {
            const newApps = currentApps.filter(
              (app) => !appointmentsRef.current.some((prev) => prev._id === app._id)
            );
            if (newApps.length > 0) {
              newApps.forEach((app) => {
                toast.info(`New Appointment assigned: ${app.firstName} ${app.lastName}!`);
              });
            }
          }
        } catch (error) {
          toast.error(error.response?.data?.message || "Failed to fetch appointments");
        }
      };
      
      fetchAppointments();

      // Poll every 10 seconds for real-time doctor assignment updates
      const interval = setInterval(fetchAppointments, 10000);
      return () => clearInterval(interval);
    }
  }, [isDoctor]);

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await axios.put(`http://localhost:4000/api/v1/appointment/update/${id}`, { status }, {
        withCredentials: true,
      });
      toast.success(res.data.message);
      setAppointments((prev) => prev.map((app) => app._id === id ? { ...app, status } : app));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update appointment");
    }
  };

  return (
    <>
      <Hero
        title={isDoctor ? "Your Assigned Appointments" : "Schedule Your Appointment | ZeeCare Medical Institute"}
        imageUrl={"/signin.png"}
      />
      {isDoctor ? (
        <div className="container appointments-section" style={{ padding: "40px 0" }}>
          <h2 style={{ color: "#271776", marginBottom: "20px" }}>Assigned Appointments</h2>
          <div className="table-responsive" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
            <table className="appointments-table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                  <th style={{ padding: "12px" }}>Patient Name</th>
                  <th style={{ padding: "12px" }}>Date</th>
                  <th style={{ padding: "12px" }}>Department</th>
                  <th style={{ padding: "12px" }}>Status</th>
                  <th style={{ padding: "12px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length > 0 ? (
                  appointments.map((app) => (
                    <tr key={app._id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                      <td style={{ padding: "12px" }}>{app.firstName} {app.lastName}</td>
                      <td style={{ padding: "12px" }}>{app.appointment_date}</td>
                      <td style={{ padding: "12px" }}>{app.department}</td>
                      <td style={{ padding: "12px" }}>
                        <span className={`status-badge ${app.status.toLowerCase()}`} style={{
                          padding: "4px 8px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          textTransform: "uppercase",
                          backgroundColor: app.status === "Accepted" ? "#d1fae5" : app.status === "Rejected" ? "#fee2e2" : "#fef3c7",
                          color: app.status === "Accepted" ? "#10b981" : app.status === "Rejected" ? "#ef4444" : "#f59e0b"
                        }}>
                          {app.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          {app.status !== "Accepted" && (
                            <button
                              onClick={() => handleStatusUpdate(app._id, "Accepted")}
                              style={{ border: "none", backgroundColor: "#d1fae5", color: "#10b981", padding: "6px 12px", borderRadius: "5px", cursor: "pointer" }}
                            >
                              Accept
                            </button>
                          )}
                          {app.status !== "Rejected" && (
                            <button
                              onClick={() => handleStatusUpdate(app._id, "Rejected")}
                              style={{ border: "none", backgroundColor: "#fee2e2", color: "#ef4444", padding: "6px 12px", borderRadius: "5px", cursor: "pointer" }}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>No appointments assigned to you.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <AppointmentForm />
      )}
    </>
  );
};

export default Appointment;