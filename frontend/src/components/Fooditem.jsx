import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faIndianRupeeSign } from "@fortawesome/free-solid-svg-icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  addItemToCart,
  updateCartQuantity,
  removeItemFromCart,
} from "../redux/actions/cartActions";
import axios from "axios";
import { getMenus } from "../redux/actions/menuActions";

const Fooditem = ({ fooditem, restaurant }) => {
  const [quantity, setQuantity] = useState(1);
  const [showButtons, setShowButtons] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  //state (Redux Toolkit user slice)
  const { user } = useSelector((state) => state.user);
  const isAuthenticated = !!user;

  //cart from slice
  const { cartItems } = useSelector((state) => state.cart);

  useEffect(() => {
    const cartItem = cartItems.find(
      (item) => item.foodItem._id === fooditem._id
    );

    if (cartItem) {
      setQuantity(cartItem.quantity);
      setShowButtons(true);
    } else {
      setQuantity(1);
      setShowButtons(false);
    }
  }, [cartItems, fooditem]);

  // ➖ decrease
  const decreaseQty = () => {
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);

      //params
      dispatch(updateCartQuantity(fooditem._id, newQuantity));
    } else {
      setQuantity(0);
      setShowButtons(false);
      dispatch(removeItemFromCart(fooditem._id));
    }
  };

  // ➕ increase
  const increaseQty = () => {
    if (quantity < fooditem.stock) {
      const newQuantity = quantity + 1;
      setQuantity(newQuantity);

      dispatch(updateCartQuantity(fooditem._id, newQuantity));
    } else {
      alert("Exceeded stock limit");
    }
  };

  //add to cart
  const addToCartHandler = () => {
    if (!isAuthenticated) {
      return navigate("/users/login");
    }

    dispatch(addItemToCart(fooditem._id, restaurant, quantity));
    setShowButtons(true);
  };

  return (
    <div className="col-sm-12 col-md-6 col-lg-3 my-3">
      <div className="card p-3 d-flex flex-column justify-content-between" style={{ height: "100%", position: "relative" }}>
        <div>
          <div className="position-relative overflow-hidden rounded mb-3" style={{ height: "180px" }}>
            <img
              className="card-img-top food-image"
              src={fooditem.images?.[0]?.url || "/images/placeholder.png"}
              alt={fooditem.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <div className="d-flex flex-column">
            <h5 className="card-title text-left mb-1" style={{ fontSize: "1.1rem", fontWeight: "700" }}>{fooditem.name}</h5>
            <p className="fooditem_des text-left mb-3">{fooditem.description}</p>
          </div>
        </div>

        <div>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <p className="card-text mb-0" style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--accent-color)" }}>
              <FontAwesomeIcon icon={faIndianRupeeSign} size="xs" className="mr-1" />
              {fooditem.price}
            </p>

            <span className={fooditem.stock > 0 ? "greenColor" : "redColor"} style={{ fontSize: "0.75rem", background: fooditem.stock > 0 ? "rgba(16, 185, 129, 0.08)" : "rgba(239, 68, 68, 0.08)", padding: "0.2rem 0.6rem", borderRadius: "50px" }}>
              {fooditem.stock > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <div className="mt-2">
            {!showButtons ? (
              (!isAuthenticated || user?.role !== "admin") && (
                <button
                  id="cart_btn"
                  className="btn btn-primary btn-block d-flex align-items-center justify-content-center gap-1"
                  disabled={fooditem.stock === 0}
                  onClick={addToCartHandler}
                  style={{ borderRadius: "50px", width: "100%" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: "1.1rem" }}>shopping_cart</span>
                  Add to Cart
                </button>
              )
            ) : (
              <div className="d-flex justify-content-center">
                <div className="stockCounter">
                  <span className="btn btn-danger minus d-flex align-items-center justify-content-center" onClick={decreaseQty}>
                    -
                  </span>

                  <input
                    type="number"
                    className="form-control count"
                    value={quantity}
                    readOnly
                  />

                  <span className="btn btn-primary plus d-flex align-items-center justify-content-center" onClick={increaseQty}>
                    +
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ADMIN DELETE */}
          {isAuthenticated && user?.role === "admin" && (
            <button
              className="btn btn-danger btn-sm mt-3 w-100 d-flex align-items-center justify-content-center gap-1"
              style={{ borderRadius: "50px", border: "none", fontSize: "0.75rem", fontWeight: "600", padding: "0.45rem" }}
              onClick={async () => {
                if (!window.confirm("Delete this food item?")) return;

                try {
                  await axios.delete(`/api/v1/eats/item/${fooditem._id}`, {
                    withCredentials: true,
                  });

                  if (restaurant) {
                    dispatch(getMenus(restaurant));
                  }
                } catch (err) {
                  console.error(err);
                  alert(
                    err.response?.data?.message || "Unable to delete item"
                  );
                }
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "0.95rem" }}>delete</span>
              Delete Item
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Fooditem;