import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Loader from "../layout/Loader";

const Profile = () => {
  const { user, loading } = useSelector((state) => state.user);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="row justify-content-center mt-5 user-info">
            <div className="col-12 col-md-6 col-lg-5 profile" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
              <div className="d-flex align-items-center mb-4 pb-3" style={{ borderBottom: "1px solid var(--border-color)" }}>
                <figure className="avatar avatar-profile text-center mr-3 mb-0" style={{ width: "80px", height: "80px" }}>
                  <img
                    className="rounded-circle figure-img img-fluid"
                    src={user.avatar.url}
                    alt={user.name}
                    style={{ border: "2px solid var(--accent-color)" }}
                  />
                </figure>
                <div className="text-left">
                  <span style={{ fontSize: "1rem", color: "var(--text-secondary)" }}>Welcome back,</span>
                  <h3 className="mb-0" style={{ fontSize: "1.4rem", fontWeight: "700" }}>{user.name}</h3>
                </div>
              </div>

              <div className="text-left mt-3">
                <h4>Full Name</h4>
                <p className="d-flex align-items-center" style={{ fontSize: "1.05rem", fontWeight: "500" }}>
                  <span className="material-symbols-outlined mr-2" style={{ fontSize: "1.2rem", color: "var(--accent-color)" }}>badge</span>
                  {user.name}
                </p>

                <h4>Email Address</h4>
                <p className="d-flex align-items-center" style={{ fontSize: "1.05rem", fontWeight: "500" }}>
                  <span className="material-symbols-outlined mr-2" style={{ fontSize: "1.2rem", color: "var(--accent-color)" }}>mail</span>
                  {user.email}
                </p>

                <h4>Joined On</h4>
                <p className="d-flex align-items-center" style={{ fontSize: "1.05rem", fontWeight: "500" }}>
                  <span className="material-symbols-outlined mr-2" style={{ fontSize: "1.2rem", color: "var(--accent-color)" }}>calendar_today</span>
                  {String(user.createdAt).substring(0, 10)}
                </p>
              </div>

              <Link
                to="/users/me/update"
                id="edit_profile"
                className="btn btn-primary btn-block mt-4 py-2"
                style={{ borderRadius: "50px" }}
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Profile;
