import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";

const DoctorsApproval = () => {
  const [doctors, setDoctors] = useState([]);
  const { isAuthenticated, role } = useContext(Context);

  useEffect(() => {
    const fetchPendingDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/user/doctors/pending",
          { withCredentials: true }
        );
        setDoctors(data.doctors);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch doctors");
      }
    };

    if (isAuthenticated && role === "Admin") {
      fetchPendingDoctors();
    }
  }, [isAuthenticated, role]);

  const handleStatusUpdate = async (id, status) => {
    try {
      const { data } = await axios.put(
        `http://localhost:4000/api/v1/user/doctor/status/${id}`,
        { status },
        { withCredentials: true }
      );
      toast.success(data.message);
      setDoctors((prev) => prev.filter((doctor) => doctor._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="page" style={{ padding: "20px" }}>
      <div className="container">
        <h2 style={{ marginBottom: "20px", color: "#111" }}>Pending Doctor Approvals</h2>
        {doctors && doctors.length > 0 ? (
          <div className="table-responsive">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f4f4f4", textAlign: "left" }}>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Name</th>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Email</th>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Phone</th>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Department</th>
                  <th style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{`${doctor.firstName} ${doctor.lastName}`}</td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{doctor.email}</td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{doctor.phone}</td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>{doctor.doctorDepartment}</td>
                    <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                      <button
                        className="btn btn-success"
                        onClick={() => handleStatusUpdate(doctor._id, "Approved")}
                        style={{ marginRight: "10px", backgroundColor: "#28a745", color: "white", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" }}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleStatusUpdate(doctor._id, "Rejected")}
                        style={{ backgroundColor: "#dc3545", color: "white", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No pending approvals at the moment.</p>
        )}
      </div>
    </div>
  );
};

export default DoctorsApproval;
