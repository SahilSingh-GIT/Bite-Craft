import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../layout/Loader";

import { useDispatch, useSelector } from "react-redux";
import { login } from "../../redux/actions/userActions";
import { clearErrors } from "../../redux/slices/userSlice";

import { toast } from "react-toastify";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.user,
  );

  useEffect(() => {
    if (isAuthenticated) {
      toast.success("Login successful");
      navigate("/");
    }

    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
  }, [dispatch, isAuthenticated, error, navigate]);

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(login(email, password));
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="row wrapper justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <form className="shadow-lg" onSubmit={submitHandler} style={{ border: "1px solid var(--border-color)" }}>
              <h1 className="mb-4">Login</h1>

              <div className="form-group">
                <label htmlFor="email_field">Email Address</label>
                <input
                  type="email"
                  id="email_field"
                  className="form-control"
                  value={email}
                  placeholder="Enter your email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password_field">Password</label>
                <input
                  type="password"
                  id="password_field"
                  className="form-control"
                  value={password}
                  placeholder="Enter your password"
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="d-flex align-items-center justify-content-between mt-3">
                <Link to="/users/forgetPassword" style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Forgot Password?
                </Link>
                <Link to="/users/signup" style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: "600" }}>
                  New User? Register
                </Link>
              </div>

              <button className="btn btn-primary btn-block py-2 mt-4" style={{ borderRadius: "50px" }}>
                LOGIN
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
