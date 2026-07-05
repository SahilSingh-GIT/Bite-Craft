import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { getMenus, addItemToMenu, createMenu } from "../redux/actions/menuActions"; // ✅ FIXED IMPORT
import { getRestaurants } from "../redux/actions/restaurantAction";
import Fooditem from "./Fooditem";
import axios from "axios";

const Menu = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { menus, menuId, loading, error, addingItem, addError } = useSelector(
    (state) => state.menus
  );

  const { isAuthenticated, user } = useSelector((state) => state.user);

  const [showMenuCreate, setShowMenuCreate] = useState(false);
  const [newMenuCategory, setNewMenuCategory] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [itemToAdd, setItemToAdd] = useState({ category: "", foodItemId: "" });
  const [availableItems, setAvailableItems] = useState([]);
  const [creatingFood, setCreatingFood] = useState(false);

  const [newFood, setNewFood] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
    imageUrl: "",
  });

  useEffect(() => {
    dispatch(getMenus(id));
    dispatch(getRestaurants());
  }, [dispatch, id]);

  // fetch food items
  const fetchItems = async () => {
    try {
      const { data } = await axios.get(`/api/v1/eats/items/${id}`);
      setAvailableItems(data.data);
    } catch (err) {
      console.error("failed to load items", err);
    }
  };

  // FIXED createMenu
  const submitMenuCreation = async (e) => {
    e.preventDefault();
    if (!newMenuCategory) return;

    const result = await dispatch(
      createMenu({ restaurantId: id, category: newMenuCategory })
    );

    if (createMenu.fulfilled.match(result)) {
      dispatch(getMenus(id)); // optional refresh
      setShowMenuCreate(false);
      setNewMenuCategory("");
    }
  };

  const submitNewFood = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newFood,
        price: parseFloat(newFood.price) || 0,
        stock: parseInt(newFood.stock) || 0,
        restaurant: id,
      };

      const { data } = await axios.post("/api/v1/eats/item", payload, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });

      const created = data.data;

      setAvailableItems((prev) => [...prev, created]);
      setItemToAdd({ ...itemToAdd, foodItemId: created._id });

      setCreatingFood(false);
      setNewFood({
        name: "",
        price: "",
        description: "",
        stock: "",
        imageUrl: "",
      });

      return created;
    } catch (err) {
      console.error("unable to create food item", err);
      alert(err.response?.data?.message || err.message);
      return null;
    }
  };

  return (
    <div className="py-4">
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">Error: {error}</Message>
      ) : menus && menus.length > 0 ? (
        menus.map((menu) => {
          const deleteMenu = async () => {
            if (!window.confirm("Delete this menu category?")) return;
            try {
              await axios.delete(
                `/api/v1/eats/stores/${id}/menus/${menu._id}`,
                {
                  withCredentials: true,
                }
              );
              dispatch(getMenus(id));
            } catch (err) {
              console.error(err);
              alert(err.response?.data?.message || "Unable to delete menu");
            }
          };

          return (
            <div key={menu._id} className="mb-5 p-4 rounded" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="mb-0" style={{ fontSize: "1.6rem", fontWeight: "700" }}>{menu.category}</h2>

                {isAuthenticated && user && user.role === "admin" && (
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary d-flex align-items-center"
                      style={{ borderRadius: "50px", border: "1.5px solid var(--accent-color)", color: "var(--accent-color)", background: "transparent", fontSize: "0.8rem", fontWeight: "600", padding: "0.4rem 1rem" }}
                      onClick={() => {
                        setItemToAdd({
                          category: menu.category,
                          foodItemId: "",
                        });
                        fetchItems();
                        setShowAddModal(true);
                      }}
                    >
                      <span className="material-symbols-outlined mr-1" style={{ fontSize: "1.05rem" }}>add</span>
                      Add Item
                    </button>

                    <button
                      className="btn btn-sm btn-danger ml-2 d-flex align-items-center"
                      style={{ borderRadius: "50px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "var(--danger-color)", fontSize: "0.8rem", fontWeight: "600", padding: "0.4rem 1rem" }}
                      onClick={deleteMenu}
                    >
                      <span className="material-symbols-outlined mr-1" style={{ fontSize: "1.05rem" }}>delete</span>
                      Delete
                    </button>
                  </div>
                )}
              </div>

              <hr className="mb-4" />

              {menu.items && menu.items.length > 0 ? (
                <div className="row">
                  {menu.items.map((fooditem) => (
                    <Fooditem
                      key={fooditem._id}
                      fooditem={fooditem}
                      restaurant={id}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-secondary mb-0">No food items available in this category.</p>
                </div>
              )}
            </div>
          );
        })
      ) : (
        <div className="text-center py-5">
          <p className="text-secondary mb-0">No menus available for this restaurant.</p>
        </div>
      )}

      {/* add menu button */}
      {isAuthenticated && user && user.role === "admin" && (
        <div className="my-4 text-center">
          <button
            className="btn btn-primary d-inline-flex align-items-center gap-1"
            style={{ borderRadius: "50px", padding: "0.6rem 2rem" }}
            onClick={() => setShowMenuCreate(true)}
          >
            <span className="material-symbols-outlined mr-1">add_box</span>
            Add Menu Category
          </button>
        </div>
      )}

      {/* create menu modal */}
      {showMenuCreate && (
        <div className="create-modal">
          <div className="create-content">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h3 className="mb-0">Create Menu Category</h3>
              <span className="material-symbols-outlined" style={{ cursor: "pointer", color: "var(--text-secondary)" }} onClick={() => setShowMenuCreate(false)}>close</span>
            </div>

            <form onSubmit={submitMenuCreation}>
              <div className="form-group">
                <label>Category Name</label>
                <input
                  type="text"
                  value={newMenuCategory}
                  onChange={(e) => setNewMenuCategory(e.target.value)}
                  placeholder="e.g. Desserts, Main Course..."
                  required
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  className="btn btn-secondary mr-2"
                  type="button"
                  onClick={() => setShowMenuCreate(false)}
                  style={{ borderRadius: "50px", padding: "0.55rem 1.5rem" }}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  style={{ borderRadius: "50px", padding: "0.55rem 1.5rem" }}
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* add item modal */}
      {showAddModal && (
        <div className="create-modal">
          <div className="create-content" style={{ maxWidth: "600px" }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h3 className="mb-0">Add Food Item</h3>
              <span className="material-symbols-outlined" style={{ cursor: "pointer", color: "var(--text-secondary)" }} onClick={() => setShowAddModal(false)}>close</span>
            </div>

            {addError && <p className="text-danger">{addError}</p>}

            <form
              onSubmit={async (e) => {
                e.preventDefault();

                const created = await submitNewFood(e);

                if (created && created._id) {
                  dispatch(
                    addItemToMenu({
                      menuId,
                      category: itemToAdd.category,
                      foodItemId: created._id,
                      restaurantId: id,
                    })
                  ).then(() => {
                    dispatch(getMenus(id)); // optional refresh
                    setShowAddModal(false);
                  });
                }
              }}
            >
              <div className="form-group">
                <label>Menu Category</label>
                <select
                  value={itemToAdd.category}
                  onChange={(e) =>
                    setItemToAdd({
                      ...itemToAdd,
                      category: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {menus.map((m) => (
                    <option key={m._id} value={m.category}>
                      {m.category}
                    </option>
                  ))}
                </select>
              </div>

              <h5 className="mt-4 mb-3" style={{ fontSize: "1.1rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "0.5rem" }}>Create New Food Item</h5>

              <div className="form-group">
                <label>Item Name</label>
                <input
                  type="text"
                  placeholder="e.g. Paneer Tikka Masala"
                  value={newFood.name}
                  onChange={(e) =>
                    setNewFood({ ...newFood, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 299"
                  value={newFood.price}
                  onChange={(e) =>
                    setNewFood({ ...newFood, price: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter description or generate with AI..."
                    value={newFood.description}
                    onChange={(e) =>
                      setNewFood({
                        ...newFood,
                        description: e.target.value,
                      })
                    }
                    required
                    style={{ flex: 1 }}
                  />

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-info ml-2 d-flex align-items-center gap-1"
                    style={{ borderRadius: "8px", border: "1.5px solid #0dcaf0", color: "#0dcaf0", background: "transparent", whiteSpace: "nowrap", padding: "0 1rem" }}
                    onClick={async () => {
                      if (!newFood.name) return alert("Enter item name first");

                      try {
                        const { data } = await axios.post(
                          "/api/v1/ai/generate-food-ai",
                          {
                            name: newFood.name,
                            category: itemToAdd.category || "",
                            spiceLevel: "Medium",
                            price: newFood.price || 0,
                          },
                          { withCredentials: true }
                        );

                        setNewFood({
                          ...newFood,
                          description: data.data.description,
                        });
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "1rem" }}>auto_awesome</span>
                    AI Gen
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Stock Count</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={newFood.stock}
                  onChange={(e) =>
                    setNewFood({ ...newFood, stock: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newFood.imageUrl}
                  onChange={(e) =>
                    setNewFood({ ...newFood, imageUrl: e.target.value })
                  }
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  className="btn btn-secondary mr-2"
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ borderRadius: "50px", padding: "0.55rem 1.5rem" }}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  style={{ borderRadius: "50px", padding: "0.55rem 1.5rem" }}
                >
                  Create & Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;