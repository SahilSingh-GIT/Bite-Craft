import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createOrder } from "../../redux/actions/orderActions";
import { clearErrors } from "../../redux/slices/orderSlice";
import { toast } from "react-toastify";

const OrderSuccess = () => {
  const location = useLocation();
  const dispatch = useDispatch();

  const hasCalled = useRef(false); //prevent double call

  const { error, order } = useSelector((state) => state.order);

  const searchParams = new URLSearchParams(location.search);
  const session_id = searchParams.get("session_id");

  useEffect(() => {
    if (!session_id || hasCalled.current) return;

    hasCalled.current = true;

    dispatch(createOrder(session_id));
  }, [dispatch, session_id]);

  useEffect(() => {
    if (order) {
      toast.success("Order placed successfully 🎉", {
        position: "bottom-right",
      });
    }

    if (error) {
      toast.error(error, { position: "bottom-right" });
      dispatch(clearErrors());
    }
  }, [order, error, dispatch]);

  return (
    <div className="row justify-content-center py-5">
      <div className="col-12 col-md-8 col-lg-6 text-center p-5 rounded" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-lg)" }}>
        <svg
          className="checkmark"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 52 52"
        >
          <circle
            className="checkmark__circle"
            cx="26"
            cy="26"
            r="25"
            fill="none"
          />
          <path
            className="checkmark__check"
            fill="none"
            d="M14.1 27.2l7.1 7.2 16.7-16.8"
          />
        </svg>

        <h2 className="mb-3" style={{ fontSize: "1.8rem", fontWeight: "700" }}>Order Placed Successfully!</h2>
        <p className="text-secondary mb-4" style={{ fontSize: "0.98rem" }}>
          Thank you for choosing BiteCraft. Your order session has been validated and the kitchen is preparing your meal.
        </p>

        <Link to="/eats/orders/me/myOrders" className="btn btn-primary px-4 py-2" style={{ borderRadius: "50px", fontWeight: "600" }}>
          Go to My Orders
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;