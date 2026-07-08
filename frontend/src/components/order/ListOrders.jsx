import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import DataTableModule from "react-data-table-component";

const DataTable = DataTableModule.default || DataTableModule;

import Loader from "../layout/Loader";

import { getRestaurants } from "../../redux/actions/restaurantAction";
import { myOrders } from "../../redux/actions/orderActions";
import { clearErrors } from "../../redux/slices/orderSlice";

import "./ListOrders.css";

const ListOrders = () => {
  const dispatch = useDispatch();

  const { loading, error, orders } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(myOrders());
    dispatch(getRestaurants());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error, { position: "bottom-right" });
      dispatch(clearErrors());
    }
  }, [error, dispatch]);

  // Columns
  const columns = [
    {
      name: "Restaurant",
      selector: (row) => row.restaurant,
      sortable: true,
    },
    {
      name: "Items Count",
      selector: (row) => row.items,
      sortable: true,
    },
    {
      name: "Total Amount",
      selector: (row) => row.amount,
      sortable: true,
    },
    {
      name: "Order Status",
      cell: (row) => (
        <span
          className={
            row.status.includes("Delivered")
              ? "status-delivered"
              : "status-pending"
          }
        >
          {row.status}
        </span>
      ),
      sortable: true,
    },
    {
      name: "Order Date",
      selector: (row) => row.date,
      sortable: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <Link to={`/eats/orders/${row.id}`} className="btn btn-primary btn-sm px-3" style={{ borderRadius: "50px", fontSize: "0.8rem", fontWeight: "600" }}>
          View Details
        </Link>
      ),
    },
  ];

  // Data
  const data =
    orders?.map((order) => ({
      id: order._id,
      restaurant: order.restaurant?.name || "Unknown",
      items: order.orderItems.length,
      amount: `₹${order.finalTotal}`,
      status: order.orderStatus,
      date: new Date(order.createdAt).toLocaleDateString(),
    })) || [];

  return (
    <div className="list-orders-container" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
      <h1 className="orders-title" style={{ fontFamily: "var(--font-heading)" }}>My Orders</h1>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          columns={columns}
          data={data}
          pagination
          highlightOnHover
          responsive
          customStyles={customStyles}
        />
      )}
    </div>
  );
};

// ✅ Custom styling
const customStyles = {
  table: {
    style: {
      backgroundColor: "transparent",
    },
  },
  headRow: {
    style: {
      backgroundColor: "rgba(255, 255, 255, 0.02)",
      borderBottom: "1px solid var(--border-color)",
    },
  },
  headCells: {
    style: {
      fontWeight: "bold",
      fontSize: "15px",
      color: "var(--text-primary)",
      paddingLeft: "16px",
      paddingRight: "16px",
    },
  },
  rows: {
    style: {
      fontSize: "14px",
      color: "var(--text-secondary)",
      backgroundColor: "transparent",
      minHeight: "56px",
      borderBottom: "1px solid var(--border-color)",
      '&:hover': {
        backgroundColor: "rgba(255, 255, 255, 0.02) !important",
        color: "var(--text-primary) !important",
      },
    },
  },
  pagination: {
    style: {
      backgroundColor: "transparent",
      color: "var(--text-secondary)",
      borderTop: "1px solid var(--border-color)",
    },
    pageButtonsStyle: {
      fill: "var(--text-primary)",
      '&:disabled': {
        fill: "var(--text-muted)",
      },
    },
  },
};

export default ListOrders;