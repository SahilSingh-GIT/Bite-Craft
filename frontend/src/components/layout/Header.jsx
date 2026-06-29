import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Route, Routes } from "react-router-dom";
import { logout } from "../../redux/actions/userActions";

import { toast } from "react-toastify"; // 

import Search from "./Search";
import "../../App.css";


const Header = () => {
  const dispatch = useDispatch();

  // Updated slice
  const { user, loading } = useSelector((state) => state.user);
  const {cartItems} = useSelector((state => state.cart))


  const logoutHandler = () => {
    dispatch(logout());
    toast.success("Logged out successfully"); 
  };

  return (
    <>
      <nav className="navbar row sticky-top">
        {/* logo */}
        <div className="col-12 col-md-3 d-flex align-items-center justify-content-center justify-content-md-start">
          <Link to="/" className="d-flex align-items-center" style={{ textDecoration: "none" }}>
            <span className="material-symbols-outlined mr-2" style={{ color: "var(--accent-color)", fontSize: "2rem" }}>restaurant</span>
            <span className="web_logo" style={{ fontFamily: "var(--font-heading)", fontWeight: "800", letterSpacing: "0.5px", color: "var(--text-primary)", fontSize: "1.45rem", textTransform: "none" }}>
              Bite<span style={{ color: "var(--accent-color)" }}>Craft</span>
            </span>
          </Link>
        </div>

        {/* search */}
        <div className="col-12 col-md-6 mt-2 mt-md-0 d-flex align-items-center">
          <div style={{ width: "100%" }}>
            <Routes>
              <Route path="/" element={<Search />} />
              <Route
                path="/eats/stores/search/:keyword"
                element={<Search />}
              />
            </Routes>
          </div>
        </div>

        {/* right side */}
        <div className="col-12 col-md-3 mt-2 mt-md-0 d-flex align-items-center justify-content-center justify-content-md-end">
          <Link to="/cart" className="d-flex align-items-center mr-3" style={{ textDecoration: "none" }}>
            <span id="cart" className="d-flex align-items-center">
              <span className="material-symbols-outlined mr-1" style={{ fontSize: "1.3rem" }}>shopping_bag</span>
              Cart
            </span>
            <span id="cart_count">{cartItems.length}</span>
          </Link>

          {user ? (
            <div className="dropdown d-inline">
              <Link
                to="/"
                className="btn dropdown-toggle text-white d-flex align-items-center"
                id="dropDownMenuButton"
                data-toggle="dropdown"
                style={{ background: "transparent", border: "none" }}
              >
                <figure className="avatar avatar-nav mb-0 mr-2">
                  <img
                    src={user?.avatar?.url}
                    alt={user?.name}
                    className="rounded-circle"
                    style={{ border: "1.5px solid var(--accent-color)" }}
                  />
                </figure>
                <span style={{ fontSize: "0.95rem", fontWeight: "500" }}>{user?.name}</span>
              </Link>

              <div className="dropdown-menu dropdown-menu-right" aria-labelledby="dropDownMenuButton">
                <Link
                  className="dropdown-item d-flex align-items-center"
                  to="/eats/orders/me/myOrders"
                >
                  <span className="material-symbols-outlined mr-2" style={{ fontSize: "1.1rem" }}>receipt_long</span>
                  Orders
                </Link>

                <Link className="dropdown-item d-flex align-items-center" to="/users/me">
                  <span className="material-symbols-outlined mr-2" style={{ fontSize: "1.1rem" }}>person</span>
                  Profile
                </Link>

                <Link
                  className="dropdown-item text-danger d-flex align-items-center"
                  to="/"
                  onClick={logoutHandler}
                >
                  <span className="material-symbols-outlined mr-2" style={{ fontSize: "1.1rem" }}>logout</span>
                  Logout
                </Link>
              </div>
            </div>
          ) : (
            !loading && (
              <Link to="/users/login" id="login_btn" className="btn btn-sm">
                Login
              </Link>
            )
          )}
        </div>
      </nav>
    </>
  );
};

export default Header;