import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import ChatBox from "../components/ChatBox";

const DoctorChats = () => {
  const [appointments, setAppointments] = useState([]);
  const { isAuthenticated, user, role } = useContext(Context);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/appointment/doctor/appointments",
          { withCredentials: true }
        );
        // Only show patients with 'Accepted' status
        const acceptedAppts = data.appointments.filter(appt => appt.status === "Accepted");
        setAppointments(acceptedAppts);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch appointments");
      }
    };

    if (isAuthenticated && role === "Doctor") {
      fetchAppointments();
    }
  }, [isAuthenticated, role]);

  return (
    <div className="page" style={{ padding: "20px" }}>
      <div className="container">
        <h2 style={{ marginBottom: "20px", color: "#111" }}>My Patient Chats</h2>
        {appointments && appointments.length > 0 ? (
          <div className="table-responsive">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f4f4f4", textAlign: "left" }}>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Patient Name</th>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Appointment Date</th>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt._id}>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{`${appt.firstName} ${appt.lastName}`}</td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{appt.appointment_date.substring(0, 10)}</td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                      <button
                        onClick={() => setActiveChat({
                          appointmentId: appt._id,
                          otherUserName: `${appt.firstName} ${appt.lastName}`,
                          otherUserId: appt.patientId,
                        })}
                        style={{ padding: "5px 10px", backgroundColor: "#271776", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}
                      >
                        Message Patient
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No active chats available.</p>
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
    </div>
  );
};

export default DoctorChats;
