import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import ChatBox from "../components/ChatBox";

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const { isAuthenticated, user } = useContext(Context);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/appointment/patient/me",
          { withCredentials: true }
        );
        setAppointments(data.appointments);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch appointments");
      }
    };

    if (isAuthenticated && user?.role === "Patient") {
      fetchAppointments();
    }
  }, [isAuthenticated, user]);

  return (
    <div className="container" style={{ padding: "40px 20px", minHeight: "60vh" }}>
      <h2>My Appointments</h2>
      {appointments && appointments.length > 0 ? (
        <div className="table-responsive">
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
            <thead>
              <tr style={{ backgroundColor: "#f4f4f4", textAlign: "left" }}>
                <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Date</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Doctor</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Department</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Status</th>
                <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt._id}>
                  <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{appt.appointment_date.substring(0, 10)}</td>
                  <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{`${appt.doctor.firstName} ${appt.doctor.lastName}`}</td>
                  <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{appt.department}</td>
                  <td style={{ padding: "10px", borderBottom: "1px solid #ddd", fontWeight: "bold", color: appt.status === "Pending" ? "orange" : appt.status === "Accepted" ? "green" : "red" }}>
                    {appt.status}
                  </td>
                  <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                    {appt.status === "Accepted" && (
                      <button
                        onClick={() => setActiveChat({
                          appointmentId: appt._id,
                          otherUserName: `${appt.doctor.firstName} ${appt.doctor.lastName}`,
                          otherUserId: appt.doctorId,
                        })}
                        style={{ padding: "5px 10px", backgroundColor: "#271776", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}
                      >
                        Message Doctor
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>You have no appointments yet.</p>
      )}

      {activeChat && (
        <ChatBox
          appointmentId={activeChat.appointmentId}
          otherUserName={activeChat.otherUserName}
          otherUserId={activeChat.otherUserId}
          onClose={() => setActiveChat(null)}
        />
      )}
    </div>
  );
};

export default MyAppointments;
