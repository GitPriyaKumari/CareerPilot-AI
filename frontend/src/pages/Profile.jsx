import "../styles/Profile.css";

import React from "react";
import "../styles/Profile.css";

function Profile() {
  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <p className="profile-eyebrow">YOUR ACCOUNT</p>
          <h1>My Profile</h1>
          <p>Manage your personal information and career details.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">P</div>

        <div className="profile-user-details">
          <h2>Priya Kumari</h2>
          <p>CareerPilot Member</p>
        </div>
      </div>

      <div className="profile-card profile-information">
        <h2>Personal Information</h2>
        <p className="profile-description">
          Your account information will appear here.
        </p>

        <div className="profile-field">
          <label>Full Name</label>
          <input type="text" value="Priya Kumari" readOnly />
        </div>

        <div className="profile-field">
          <label>Email Address</label>
          <input type="email" placeholder="Your registered email" readOnly />
        </div>

        <div className="profile-note">
          Profile editing will be connected to your backend in the next step.
        </div>
      </div>
    </div>
  );
}

export default Profile;
