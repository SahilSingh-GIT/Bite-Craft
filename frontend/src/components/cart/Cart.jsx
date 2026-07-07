import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCartItems,
  removeItemFromCart,
  updateCartQuantity,
} from "../../redux/actions/cartActions";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faIndianRupee } from "@fortawesome/free-solid-svg-icons";
import { payment } from "../../redux/actions/orderActions";
import { toast } from "react-toastify"; 

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems, restaurant } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCartItems());
  }, [dispatch]);

  const removeCartItemHandler = (id) => {
    dispatch(removeItemFromCart(id));
    toast.success("Item removed from cart"); 
  };

  const increaseQty = (id, quantity, stock) => {
    const newQty = quantity + 1;
    if (newQty > stock) {
      toast.error("Exceeded stock limit");
      return;
    }
    dispatch(updateCartQuantity(id, newQty));
  };

  const decreaseQty = (id, quantity) => {
    if (quantity > 1) {
      const newQty = quantity - 1;
      dispatch(updateCartQuantity(id, newQty));
    } else {
      toast.error("Minimum quantity reached"); 
    }
  };

  const checkoutHandler = () => {
    dispatch(payment(cartItems, restaurant));
    // // navigate("/delivery");
  };

  return (
    <div className="py-4">
      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <span className="material-symbols-outlined mb-3" style={{ fontSize: "5rem", color: "var(--text-muted)" }}>shopping_cart_off</span>
          <h2 style={{ fontSize: "1.8rem", fontWeight: "700" }}>Your Cart is Empty</h2>
          <p className="text-secondary mb-4">Add some delicious dishes to get started.</p>
          <Link to="/" className="btn btn-primary px-4 py-2" style={{ borderRadius: "50px" }}>Go Explore Restaurants</Link>
        </div>
      ) : (
        <>
          <div className="cart-header my-4 text-left d-flex flex-wrap align-items-baseline justify-content-between gap-2">
            <h2 className="mb-0" style={{ fontSize: "1.8rem", fontWeight: "800" }}>
              Your Cart <span style={{ color: "var(--text-secondary)", fontSize: "1.1rem", fontWeight: "500" }}>({cartItems.length} {cartItems.length === 1 ? "item" : "items"})</span>
            </h2>
            {restaurant && (
              <h5 className="mb-0 text-secondary" style={{ fontSize: "1rem" }}>
                Ordering from: <span style={{ color: "var(--accent-color)", fontWeight: "600" }}>{restaurant.name}</span>
              </h5>
            )}
          </div>

          <div className="row d-flex justify-content-between cartt m-0" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
            <div className="col-12 col-lg-8">
              {cartItems.map((item) => (
                <div className="cart-item" key={item._id}>
                  <div className="row align-items-center">
                    <div className="col-4 col-lg-3">
                      <img
                        src={item.foodItem.images[0].url}
                        alt={item.foodItem.name}
                        height="80"
                        width="100"
                        style={{ borderRadius: "var(--radius-md)" }}
                      />
                    </div>

                    <div className="col-8 col-lg-3 text-left mt-2 mt-lg-0">
                      <h6 className="mb-0 font-weight-bold" style={{ fontSize: "0.95rem" }}>{item.foodItem.name}</h6>
                      <span className="small text-muted">Stock availability: {item.foodItem.stock}</span>
                    </div>

                    <div className="col-4 col-lg-2 mt-3 mt-lg-0 text-left text-lg-center">
                      <p id="card_item_price" className="mb-0">
                        <FontAwesomeIcon icon={faIndianRupee} size="xs" className="mr-1" />
                        {item.foodItem.price}
                      </p>
                    </div>

                    <div className="col-5 col-lg-3 mt-3 mt-lg-0 d-flex justify-content-start justify-content-lg-center">
                      <div className="stockCounter">
                        <span
                          className="btn btn-danger minus d-flex align-items-center justify-content-center"
                          onClick={() =>
                            decreaseQty(item.foodItem._id, item.quantity)
                          }
                        >
                          -
                        </span>

                        <input
                          type="number"
                          className="form-control count"
                          value={item.quantity}
                          readOnly
                        />

                        <span
                          className="btn btn-primary plus d-flex align-items-center justify-content-center"
                          onClick={() =>
                            increaseQty(
                              item.foodItem._id,
                              item.quantity,
                              item.foodItem.stock
                            )
                          }
                        >
                          +
                        </span>
                      </div>
                    </div>

                    <div className="col-3 col-lg-1 mt-3 mt-lg-0 d-flex justify-content-end justify-content-lg-center">
                      <button
                        id="delete_cart_item"
                        className="btn d-flex align-items-center justify-content-center"
                        style={{ border: "none", outline: "none" }}
                        onClick={() =>
                          removeCartItemHandler(item.foodItem._id)
                        }
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "1.15rem" }}>delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="col-12 col-lg-4 my-4">
              <div id="order_summary" style={{ background: "rgba(255, 255, 255, 0.02)" }}>
                <h4>Order Summary</h4>
                <hr />

                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="text-secondary">Subtotal</span>
                  <span className="font-weight-bold" style={{ color: "var(--text-primary)" }}>
                    {cartItems.reduce(
                      (acc, item) => acc + Number(item.quantity),
                      0
                    )} Units
                  </span>
                </div>

                <div className="d-flex align-items-center justify-content-between mb-4">
                  <span className="text-secondary">Total Amount</span>
                  <span className="font-weight-bold" style={{ color: "var(--accent-color)", fontSize: "1.25rem" }}>
                    <FontAwesomeIcon icon={faIndianRupee} size="xs" className="mr-1" />
                    {cartItems
                      .reduce(
                        (acc, item) =>
                          acc + item.quantity * item.foodItem.price,
                        0
                      )
                      .toFixed(2)}
                  </span>
                </div>

                <hr />

                <button
                  id="checkout_btn"
                  className="btn btn-primary btn-block py-2"
                  style={{ borderRadius: "50px", fontWeight: "600" }}
                  onClick={checkoutHandler}
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;