import React, { useState,useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteRestaurant } from "../redux/actions/restaurantAction";

const Restaurant = ({ restaurant }) => {
  const dispatch = useDispatch();
  const [showAI, setShowAI] = useState(false);

  const { isAuthenticated, user } = useSelector(
    (state) => state.user || {}
  );

  //DELETE
  const handleDelete = () => {
    if (!window.confirm("Delete this restaurant?")) return;

    dispatch(deleteRestaurant(restaurant._id)).catch(() => {
      alert("Unable to delete");
    });
  };
  return (
    <div className="col-12 my-3" style={{ position: "relative" }}>
      <div className="card restaurant-card p-3">
        <Link to={`/eats/stores/${restaurant._id}/menus`} className="d-flex align-items-center">
          <img
            className="restaurant-image"
            src={restaurant.images?.[0]?.url}
            alt={restaurant.name}
          />
        </Link>

        <div className="restaurant-info">
          <div className="d-flex align-items-center justify-content-between">
            <h4 className="mb-1" style={{ fontSize: "1.3rem", fontWeight: "700" }}>{restaurant.name}</h4>
            
            {restaurant.isVeg && (
              <span className="badge text-success d-flex align-items-center" style={{ background: "rgba(16, 185, 129, 0.08)", padding: "0.3rem 0.6rem", borderRadius: "50px", fontSize: "0.75rem", border: "1px solid rgba(16, 185, 129, 0.15)" }}>
                <span className="mr-1" style={{ fontSize: "6px" }}>🟢</span> Pure Veg
              </span>
            )}
          </div>

          <p className="rest_address mb-2">
            <span className="material-symbols-outlined mr-1" style={{ fontSize: "0.95rem", verticalAlign: "middle", color: "var(--text-muted)" }}>location_on</span>
            {restaurant.address}
          </p>

          <div className="ratings mb-2">
            <div className="rating-outer">
              <div
                className="rating-inner"
                style={{
                  width: `${(restaurant.ratings / 5) * 100}%`,
                }}
              ></div>
            </div>

            <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              ({restaurant.numOfReviews} Reviews)
            </span>
          </div>

          {restaurant.reviewSentiment && (
            <button
              className="ai-btn mt-2"
              onClick={() => setShowAI(!showAI)}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", border: "none" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "1.05rem" }}>auto_awesome</span>
              {showAI ? "Hide Insights" : "AI Review Summary"}
            </button>
          )}

          {showAI && (
            <div className="ai-insights-box">
              <div className="ai-status d-flex align-items-center">
                <span className="material-symbols-outlined mr-1" style={{ fontSize: "1.1rem" }}>emoji_emotions</span>
                Review Summary : <strong>{restaurant.reviewSentiment}</strong>
              </div>

              <ul>
                {(restaurant.reviewSummaryBullets || []).map((point, index) => (
                  <li key={index} style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{point}</li>
                ))}
              </ul>

              {restaurant.reviewTopMentions && restaurant.reviewTopMentions.length > 0 && (
                <div className="mentions">
                  {restaurant.reviewTopMentions.map((item, index) => (
                    <span key={index} className="mention-tag">
                      #{item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {isAuthenticated && user && user.role === "admin" && (
          <button
            className="btn btn-danger btn-sm"
            onClick={handleDelete}
            style={{
              position: "absolute",
              top: "15px",
              right: "20px",
              borderRadius: "50px",
              padding: "0.3rem 0.9rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              border: "none",
              fontSize: "0.75rem",
              fontWeight: "600",
              boxShadow: "var(--shadow-sm)"
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "0.95rem" }}>delete</span>
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default Restaurant;