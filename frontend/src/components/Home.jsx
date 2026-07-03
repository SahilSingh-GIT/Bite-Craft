import React, { useEffect, useState } from "react";
import {
  sortByRatings,
  sortByReviews,
  toggleVegOnly,
} from "../redux/slices/restaurantSlice";

import {
  createRestaurant,
  getRestaurants,
} from "../redux/actions/restaurantAction";
import Restaurant from "./Restaurant";
import Loader from "./layout/Loader";
import Message from "./Message";
import { useDispatch, useSelector } from "react-redux";
import CountRestaurant from "./CountRestaurant";
import { useParams } from "react-router-dom";

const Home = () => {
  const dispatch = useDispatch();
  const { keyword } = useParams();

  const {
    loading: restaurantsLoading,
    error: restaurantsError,
    restaurants,
    showVegOnly,
    creating,
    createError,
  } = useSelector((state) => state.restaurants);

  const {
    loading: authLoading,
    isAuthenticated,
    user,
  } = useSelector((state) => state.user);

  useEffect(() => {
    if (restaurantsError) {
      console.error("Restaurant error:", restaurantsError);
    }
    dispatch(getRestaurants(keyword));
  }, [dispatch, keyword]);

  const handleSortByRatings = () => {
    dispatch(sortByRatings());
  };

  const handleSortByReviews = () => {
    dispatch(sortByReviews());
  };

  // admin controls
  const [showCreate, setShowCreate] = useState(false);
  const [newRestaurant, setNewRestaurant] = useState({
    name: "",
    address: "",
    isVeg: false,
    location: { type: "Point", coordinates: [] },
    imageUrl: "",
  });
  const [coordsInput, setCoordsInput] = React.useState("");

  const handleOpenCreate = () => {
    setCoordsInput(newRestaurant.location.coordinates.join(","));
    setShowCreate(true);
  };

  const handleCloseCreate = () => {
    setShowCreate(false);
    setCoordsInput("");
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;

    if (name === "isVeg") {
      setNewRestaurant({ ...newRestaurant, isVeg: checked });
    } else if (name === "coordinates") {
      setCoordsInput(value);

      const parts = value
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v !== "");

      const coords = parts.map((v) => parseFloat(v)).filter((n) => !isNaN(n));

      setNewRestaurant({
        ...newRestaurant,
        location: { ...newRestaurant.location, coordinates: coords },
      });
    } else if (name === "imageUrl") {
      setNewRestaurant({ ...newRestaurant, imageUrl: value });
    } else {
      setNewRestaurant({ ...newRestaurant, [name]: value });
    }
  };

  const submitCreate = async (e) => {
    e.preventDefault();

    const payload = {
      name: newRestaurant.name,
      address: newRestaurant.address,
      isVeg: newRestaurant.isVeg,
      location: newRestaurant.location,
      images: [
        {
          public_id: "default",
          url: newRestaurant.imageUrl,
        },
      ],
    };

    const result = await dispatch(createRestaurant(payload));

    // ✅ close only if success
    if (createRestaurant.fulfilled.match(result)) {
      handleCloseCreate();
      setCoordsInput("");
    }
  };

  const handleToggleVegOnly = () => {
    dispatch(toggleVegOnly());
  };

  return (
    <>
      {/* Premium Hero Banner */}
      <div className="hero-banner my-4 p-5 text-left rounded-lg position-relative overflow-hidden" style={{
        background: "linear-gradient(135deg, rgba(255, 107, 53, 0.12) 0%, rgba(255, 71, 87, 0.04) 100%)",
        border: "1px solid rgba(255, 107, 53, 0.15)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-sm)"
      }}>
        <div className="row align-items-center">
          <div className="col-12 col-md-8">
            <span className="badge mb-3" style={{ background: "rgba(255, 107, 53, 0.15)", color: "var(--accent-color)", fontWeight: "600", padding: "0.4rem 1rem", borderRadius: "50px", fontSize: "0.85rem" }}>
              ✨ BiteCraft Gourmet Experience
            </span>
            <h1 className="font-weight-bold mb-3" style={{ fontFamily: "var(--font-heading)", color: "var(--text-primary)", fontSize: "2.5rem", lineHeight: "1.25" }}>
              Craving something delicious? <br/>
              Explore <span style={{ color: "var(--accent-color)" }}>AI-Generated Flavors</span>
            </h1>
            <p className="text-secondary mb-0" style={{ fontSize: "1.02rem", fontWeight: "400", maxWidth: "600px" }}>
              Taste the future of food delivery. Enjoy automated culinary recommendations, explore review summaries, and order from top partner kitchens.
            </p>
          </div>
          <div className="col-12 col-md-4 d-none d-md-flex justify-content-center align-items-center">
            <span className="material-symbols-outlined" style={{ fontSize: "6.5rem", color: "var(--accent-color)", opacity: "0.85" }}>
              restaurant_menu
            </span>
          </div>
        </div>
      </div>

      <CountRestaurant />
      
      {restaurantsLoading ? (
        <Loader />
      ) : restaurantsError ? (
        <Message variant="danger"> {restaurantsError}</Message>
      ) : (
        <>
          <section>
            {/* Sorting & Veg filter bar */}
            <div className="sort-filter-bar d-flex flex-wrap align-items-center justify-content-between mb-4 p-3" style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-color)",
              borderRadius: "var(--radius-lg)"
            }}>
              <span className="text-secondary font-weight-500" style={{ fontSize: "0.95rem" }}>
                Filter & Sort Restaurants
              </span>
              <div className="sort mb-0 d-flex gap-2">
                <button className="sort_veg" onClick={handleToggleVegOnly} style={{ border: showVegOnly ? "1.5px solid var(--success-color)" : "1px solid var(--border-color)" }}>
                  {showVegOnly ? "🌱 Show All" : "🟢 Pure Veg Only"}
                </button>

                <button className="sort_rev" onClick={handleSortByReviews}>
                  Sort By Reviews
                </button>

                <button className="sort_rate" onClick={handleSortByRatings}>
                  Sort By Ratings
                </button>
              </div>
            </div>

            <div className="row mt-4">
              {/* Restaurant List mapping */}
              {restaurants && restaurants.length > 0 ? (
                restaurants.map((restaurant) =>
                  !showVegOnly || restaurant.isVeg ? (
                    <Restaurant key={restaurant._id} restaurant={restaurant} />
                  ) : null,
                )
              ) : (
                <div className="col-12 text-center py-5">
                  <Message variant="info"> No restaurants Found. </Message>
                </div>
              )}

              {/* admin add restaurant button */}
              {isAuthenticated && user && user.role === "admin" && (
                <div className="col-sm-12 col-md-6 col-lg-3 my-3">
                  <div
                    className="card p-4 text-center d-flex flex-column align-items-center justify-content-center"
                    style={{
                      cursor: "pointer",
                      minHeight: "220px",
                      border: "2px dashed var(--accent-color)",
                      background: "rgba(255, 107, 53, 0.03)",
                      borderRadius: "var(--radius-lg)"
                    }}
                    onClick={handleOpenCreate}
                  >
                    <span className="material-symbols-outlined mb-2" style={{ fontSize: "3.2rem", color: "var(--accent-color)" }}>add_circle</span>
                    <h5 className="mb-0" style={{ fontFamily: "var(--font-heading)", fontWeight: "600" }}>Add Restaurant</h5>
                    <p className="small text-muted mt-1 mb-0">Register a new store partner</p>
                  </div>
                </div>
              )}
            </div>

            {/* create form modal */}
            {showCreate && (
              <div className="create-modal">
                <div className="create-content">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <h3 className="mb-0">Create Restaurant</h3>
                    <span className="material-symbols-outlined" style={{ cursor: "pointer", color: "var(--text-secondary)" }} onClick={handleCloseCreate}>close</span>
                  </div>

                  <form onSubmit={submitCreate}>
                    {createError && (
                      <Message variant="danger">{createError}</Message>
                    )}

                    <div className="form-group">
                      <label>Name</label>
                      <input
                        type="text"
                        name="name"
                        value={newRestaurant.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Address</label>
                      <input
                        type="text"
                        name="address"
                        value={newRestaurant.address}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-group d-flex align-items-center justify-content-between p-2 rounded" style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid var(--border-color)" }}>
                      <label className="mb-0">Pure Veg Restaurant</label>
                      <input
                        type="checkbox"
                        name="isVeg"
                        checked={newRestaurant.isVeg}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group mt-3">
                      <label>Coordinates (lat,lng)</label>
                      <input
                        type="text"
                        name="coordinates"
                        value={coordsInput}
                        onChange={handleChange}
                        placeholder="e.g. 40.77,-73.97"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Image URL</label>
                      <input
                        type="text"
                        name="imageUrl"
                        value={newRestaurant.imageUrl}
                        onChange={handleChange}
                        placeholder="https://..."
                        required
                      />
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <button
                        className="btn btn-secondary mr-2"
                        type="button"
                        onClick={handleCloseCreate}
                        style={{ borderRadius: "50px", padding: "0.55rem 1.5rem" }}
                      >
                        Cancel
                      </button>

                      <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={creating}
                        style={{ borderRadius: "50px", padding: "0.55rem 1.5rem" }}
                      >
                        {creating ? "Creating..." : "Create"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
};

export default Home;
