import React, { Fragment, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faIndianRupeeSign } from "@fortawesome/free-solid-svg-icons";

import Loader from "../layout/Loader";
import { getOrderDetails } from "../../redux/actions/orderActions";
import { clearErrors } from "../../redux/slices/orderSlice";


const OrderDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();

  //  order state
  const { loading, error, order } = useSelector((state) => state.order);


  // fetch data
  useEffect(() => {
    dispatch(getOrderDetails(id));
    
  }, [dispatch, id]);

  // toast error
  useEffect(() => {
    if (error) {
      toast.error(error, { position: "bottom-right" });
      dispatch(clearErrors());
    }
  }, [error, dispatch]);

  // safe destructuring
  const {
    _id,
    deliveryInfo = {},
    orderItems = [],
    paymentInfo = {},
    user = {},
    finalTotal,
    orderStatus,
    
  } = order || {};



  // delivery address
  const deliveryDetails = deliveryInfo
    ? `${deliveryInfo.address || ""}, ${deliveryInfo.city || ""}, ${
        deliveryInfo.postalCode || ""
      }, ${deliveryInfo.country || ""}`
    : "";

  // payment status
  const isPaid = paymentInfo?.status === "paid";

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="row justify-content-center py-4">
          <div className="col-12 col-md-10 col-lg-8 orderdetails" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-lg)" }}>
            <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 pb-3" style={{ borderBottom: "1px solid var(--border-color)" }}>
              <h2 className="mb-0" style={{ fontSize: "1.45rem", fontWeight: "800" }}>Order Reference</h2>
              <span className="badge p-2 text-secondary" style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid var(--border-color)", fontSize: "0.85rem", borderRadius: "8px" }}>#{_id}</span>
            </div>

            {/* Delivery Info */}
            <div className="delivery-card p-3 mb-4 rounded" style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-color)" }}>
              <h4 className="mb-3 d-flex align-items-center" style={{ color: "var(--accent-color)", marginTop: 0 }}>
                <span className="material-symbols-outlined mr-2">local_shipping</span> Delivery Information
              </h4>
              <div className="text-left pl-1">
                <p className="mb-2"><b style={{ color: "var(--text-primary)" }}>Recipient Name:</b> {user?.name || "N/A"}</p>
                <p className="mb-2"><b style={{ color: "var(--text-primary)" }}>Phone Number:</b> {deliveryInfo?.phoneNo || "N/A"}</p>
                <p className="mb-0"><b style={{ color: "var(--text-primary)" }}>Address Details:</b> {deliveryDetails || "N/A"}</p>
              </div>
            </div>

            {/* Billing & Status grid */}
            <div className="billing-status-grid row mb-4 text-left">
              <div className="col-12 col-md-4 mb-3 mb-md-0">
                <div className="p-3 rounded h-100 d-flex flex-column justify-content-center" style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-color)" }}>
                  <span className="text-secondary small d-block mb-1">Total Bill Amount</span>
                  <h3 className="mb-0" style={{ color: "var(--accent-color)", fontWeight: "800", fontSize: "1.3rem" }}>
                    <FontAwesomeIcon icon={faIndianRupeeSign} size="xs" className="mr-1" />
                    {finalTotal || 0}
                  </h3>
                </div>
              </div>
              <div className="col-12 col-md-4 mb-3 mb-md-0">
                <div className="p-3 rounded h-100 d-flex flex-column justify-content-center align-items-start" style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-color)" }}>
                  <span className="text-secondary small d-block mb-1">Payment Status</span>
                  <span className={isPaid ? "status-delivered font-weight-bold" : "status-pending font-weight-bold"}>
                    {isPaid ? "PAID" : "NOT PAID"}
                  </span>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-3 rounded h-100 d-flex flex-column justify-content-center align-items-start" style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-color)" }}>
                  <span className="text-secondary small d-block mb-1">Order Status</span>
                  <span className={orderStatus?.includes("Delivered") ? "status-delivered font-weight-bold" : "status-pending font-weight-bold"}>
                    {orderStatus || "Pending"}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <h4 className="my-4 text-left d-flex align-items-center" style={{ color: "var(--accent-color)" }}>
              <span className="material-symbols-outlined mr-2">restaurant</span> Order Items
            </h4>
            <div className="cart-item my-1 text-left pl-1">
              {orderItems.length > 0 ? (
                orderItems.map((item) => (
                  <div key={item._id} className="row align-items-center py-3" style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <div className="col-3 col-md-2">
                      <img
                        src={item.image}
                        alt={item.name}
                        height="50"
                        width="70"
                        style={{ borderRadius: "var(--radius-md)", objectFit: "cover" }}
                      />
                    </div>

                    <div className="col-5 col-md-6 pl-3 pl-md-1">
                      <span className="font-weight-bold" style={{ color: "var(--text-primary)", fontSize: "0.95rem" }}>{item.name}</span>
                    </div>

                    <div className="col-4 col-md-4 text-right">
                      <p className="mb-0 font-weight-bold" style={{ color: "var(--text-secondary)" }}>
                        {item.quantity} Item(s) &times; <FontAwesomeIcon icon={faIndianRupeeSign} size="xs" className="mx-1" />
                        {item.price}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No items found</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderDetails;