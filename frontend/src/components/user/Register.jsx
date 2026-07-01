import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { register} from "../../redux/actions/userActions";
import { clearErrors } from "../../redux/slices/userSlice";

const Register = () => {
 
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    passwordConfirm: "",
    phoneNumber: "",
  });

  const { name, email, password, passwordConfirm, phoneNumber } = user;

  const [avatar, setAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("/images/images.png");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, error, loading } = useSelector(
    (state) => state.user
  );

  //useEffect to handle redirection and error alerts
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
    if (error) {
      window.alert(error);
      dispatch(clearErrors());
    }
  }, [dispatch, isAuthenticated, error, navigate]);

  const submitHandler = (e) => {
  e.preventDefault();

  if (password !== passwordConfirm) {
    alert("Passwords do not match");
    return;
  }

  const userData = {
    name,
    email,
    password,
    passwordConfirm,
    phoneNumber,
    avatar: avatar === "" ? "/images/images.png" : avatar,
  };

  dispatch(register(userData)); 
};

  const onChange = (e) => {
    if (e.target.name === "avatar") {
      const reader = new FileReader();

      reader.onload = () => {
        if (reader.readyState === 2) {
          setAvatarPreview(reader.result);
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    } else {
      setUser({ ...user, [e.target.name]: e.target.value });
    }
  };

  return (
    <>
      <div className="row wrapper justify-content-center">
        <div className="col-12 col-md-8 col-lg-5 registration-form">
          <form
            className="shadow-lg"
            onSubmit={submitHandler}
            encType="multipart/form-data"
            style={{ border: "1px solid var(--border-color)" }}
          >
            <h1 className="mb-4">Register</h1>
            <div className="form-group">
              <label htmlFor="name_field">Full Name</label>
              <input
                type="text"
                id="name_field"
                className="form-control"
                name="name"
                value={name}
                placeholder="Enter your full name"
                onChange={onChange}
                required
              ></input>
            </div>
            <div className="form-group">
              <label htmlFor="email_field">Email Address</label>
              <input
                type="email"
                id="email_field"
                className="form-control"
                name="email"
                value={email}
                placeholder="Enter your email"
                onChange={onChange}
                required
              ></input>
            </div>
            <div className="form-group">
              <label htmlFor="password_field">Password</label>
              <input
                type="password"
                id="password_field"
                className="form-control"
                name="password"
                value={password}
                placeholder="Create password"
                onChange={onChange}
                required
              ></input>
            </div>
            <div className="form-group">
              <label htmlFor="passwordConfirm_field">Confirm Password</label>
              <input
                type="password"
                id="passwordConfirm_field"
                className="form-control"
                name="passwordConfirm"
                value={passwordConfirm}
                placeholder="Confirm password"
                onChange={onChange}
                required
              ></input>
            </div>
            <div className="form-group">
              <label htmlFor="phoneNumber_field">Phone Number</label>
              <input
                type="number"
                id="phoneNumber_field"
                className="form-control"
                name="phoneNumber"
                value={phoneNumber}
                placeholder="Enter phone number"
                onChange={onChange}
                required
              ></input>
            </div>
            <div className="form-group">
              <label htmlFor="avatar_upload">Profile Avatar</label>
              <div className="d-flex align-items-center">
                <div>
                  <figure className="avatar mr-3 mb-0">
                    <img
                      src={avatarPreview}
                      className="rounded-circle"
                      alt="Avatar Preview"
                      style={{ border: "1.5px solid var(--accent-color)" }}
                    />
                  </figure>
                </div>
                <div className="custom-file">
                  <input
                    type="file"
                    name="avatar"
                    className="custom-file-input"
                    id="customFile"
                    accept="image/*"
                    onChange={onChange}
                  ></input>
                  <label className="custom-file-label" htmlFor="customFile">
                    Choose Image File
                  </label>
                </div>
              </div>
            </div>

            <button
              id="register_button"
              type="submit"
              className="btn btn-primary btn-block py-2 mt-4"
              style={{ borderRadius: "50px" }}
              disabled={loading ? true : false}
            >
              {loading ? "REGISTERING..." : "REGISTER"}
            </button>

            <div className="text-center mt-3">
              <Link to="/users/login" style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Already have an account? Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default Register;
