import React, { useContext } from "react";
import { Context } from "../main";
import { FaUserCircle } from "react-icons/fa";

const Profile = () => {
  const { user } = useContext(Context);

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar-wrapper">
            {user?.docAvatar?.url ? (
              <img src={user.docAvatar.url} alt="Doctor Avatar" className="profile-avatar" />
            ) : (
              <FaUserCircle className="profile-avatar-placeholder" />
            )}
          </div>
          <h2>
            Dr. {user?.firstName} {user?.lastName}
          </h2>
          <span className="profile-dept-badge">{user?.doctorDepartment || "General Medicine"}</span>
        </div>

        <div className="profile-details-grid">
          <div className="detail-item">
            <label>Email Address</label>
            <p>{user?.email}</p>
          </div>
          <div className="detail-item">
            <label>Mobile Number</label>
            <p>{user?.phone}</p>
          </div>
          <div className="detail-item">
            <label>NIC Number</label>
            <p>{user?.nic}</p>
          </div>
          <div className="detail-item">
            <label>Date of Birth</label>
            <p>{user?.dob ? new Date(user.dob).toLocaleDateString() : ""}</p>
          </div>
          <div className="detail-item">
            <label>Gender</label>
            <p>{user?.gender}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
