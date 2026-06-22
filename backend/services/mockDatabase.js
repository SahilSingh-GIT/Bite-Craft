const fs = require("fs");
const path = require("path");

const restaurantsPath = path.join(__dirname, "..", "mock-data", "restaurants.json");
const foodsPath = path.join(__dirname, "..", "mock-data", "foods.json");
const menusPath = path.join(__dirname, "..", "mock-data", "menus.json");
const usersPath = path.join(__dirname, "..", "mock-data", "users.json");
const ordersPath = path.join(__dirname, "..", "mock-data", "orders.json");
const couponsPath = path.join(__dirname, "..", "mock-data", "coupons.json");
const cartsPath = path.join(__dirname, "..", "mock-data", "carts.json");

// In-memory data store loaded on boot
let restaurants = [];
let foods = [];
let menus = [];
let users = [];
let orders = [];
let coupons = [];
let carts = [];

const loadAllData = () => {
  try {
    restaurants = JSON.parse(fs.readFileSync(restaurantsPath, "utf-8"));
    foods = JSON.parse(fs.readFileSync(foodsPath, "utf-8"));
    menus = JSON.parse(fs.readFileSync(menusPath, "utf-8"));
    users = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    orders = JSON.parse(fs.readFileSync(ordersPath, "utf-8"));
    coupons = JSON.parse(fs.readFileSync(couponsPath, "utf-8"));
    carts = JSON.parse(fs.readFileSync(cartsPath, "utf-8"));
  } catch (error) {
    console.error("Error loading mock JSON data:", error.message);
  }
};

loadAllData();

const saveFile = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error(`Error saving mock data file ${filePath}:`, error.message);
  }
};

const generateId = () => {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
};

// Artificial delay helper to simulate server responsiveness
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
  delay,
  
  // RESTAURANTS
  getRestaurants: async (keyword = "", isVeg = null, sort = "") => {
    await delay(600);
    let result = [...restaurants];
    
    if (keyword) {
      const kw = keyword.toLowerCase();
      result = result.filter(r => r.name.toLowerCase().includes(kw) || r.address.toLowerCase().includes(kw));
    }
    
    if (isVeg !== null) {
      const filterVeg = String(isVeg) === "true";
      if (filterVeg) {
        result = result.filter(r => r.isVeg === true);
      }
    }
    
    if (sort) {
      if (sort === "reviews") {
        result.sort((a, b) => b.numOfReviews - a.numOfReviews);
      } else if (sort === "ratings") {
        result.sort((a, b) => b.ratings - a.ratings);
      }
    }
    
    return result;
  },
  
  getRestaurantById: async (id) => {
    await delay(300);
    const rest = restaurants.find(r => r._id === id);
    if (!rest) return null;
    
    // Attach reviews top sentiment elements
    return { ...rest };
  },
  
  createRestaurant: async (data) => {
    await delay(500);
    const newRest = {
      _id: generateId(),
      ratings: 0,
      numOfReviews: 0,
      reviews: [],
      reviewSentiment: "mixed",
      reviewSummaryBullets: ["No reviews analyzed yet."],
      reviewTopMentions: [],
      createdAt: new Date(),
      ...data
    };
    restaurants.unshift(newRest);
    saveFile(restaurantsPath, restaurants);
    return newRest;
  },
  
  deleteRestaurant: async (id) => {
    await delay(400);
    restaurants = restaurants.filter(r => r._id !== id);
    saveFile(restaurantsPath, restaurants);
    return true;
  },

  updateRestaurantReviews: async (id, reviewsList, newAvg, newCount) => {
    const idx = restaurants.findIndex(r => r._id === id);
    if (idx !== -1) {
      restaurants[idx].reviews = reviewsList;
      restaurants[idx].ratings = parseFloat(newAvg.toFixed(1));
      restaurants[idx].numOfReviews = newCount;
      
      // Auto analyze review comments locally
      const comments = reviewsList.map(r => r.Comment.toLowerCase());
      let positives = 0;
      let negatives = 0;
      
      comments.forEach(c => {
        if (c.includes("good") || c.includes("delicious") || c.includes("fresh") || c.includes("best") || c.includes("great") || c.includes("excellent")) positives++;
        if (c.includes("bad") || c.includes("stale") || c.includes("cold") || c.includes("late") || c.includes("slow")) negatives++;
      });
      
      restaurants[idx].reviewSentiment = positives > negatives ? "positive" : (negatives > positives ? "negative" : "mixed");
      restaurants[idx].reviewSummaryBullets = [
        "Prepared with fresh seasonal selections",
        positives > negatives ? "Highly rated by local foodies" : "Mixed reviews regarding delivery dispatch",
        "Neat spill-proof thermal packaging"
      ];
      restaurants[idx].reviewTopMentions = ["Fresh", "Portions", "FastService"];
      
      saveFile(restaurantsPath, restaurants);
      return restaurants[idx];
    }
    return null;
  },
  
  // FOOD ITEMS
  getFoodItems: async (storeId) => {
    await delay(500);
    return foods.filter(f => f.restaurant === storeId);
  },
  
  getFoodItemById: async (id) => {
    await delay(200);
    return foods.find(f => f._id === id);
  },
  
  createFoodItem: async (data) => {
    await delay(500);
    const newFood = {
      _id: generateId(),
      ratings: 0,
      numOfReviews: 0,
      reviews: [],
      aiDescription: "Freshly prepared dish with premium local ingredients.",
      aiTags: [data.category || "Main"],
      aiAllergens: ["Dairy"],
      aiServes: "Serves 1-2",
      aiBestFor: ["Lunch", "Dinner"],
      createdAt: new Date(),
      ...data
    };
    foods.unshift(newFood);
    saveFile(foodsPath, foods);
    return newFood;
  },
  
  updateFoodItem: async (id, data) => {
    await delay(400);
    const idx = foods.findIndex(f => f._id === id);
    if (idx !== -1) {
      foods[idx] = { ...foods[idx], ...data };
      saveFile(foodsPath, foods);
      return foods[idx];
    }
    return null;
  },
  
  deleteFoodItem: async (id) => {
    await delay(300);
    foods = foods.filter(f => f._id !== id);
    saveFile(foodsPath, foods);
    return true;
  },
  
  // MENUS
  getMenusByStoreId: async (storeId) => {
    await delay(400);
    const menuObj = menus.find(m => m.restaurant === storeId);
    if (!menuObj) return null;
    
    // Resolve FoodItem Object IDs into real FoodItems objects
    const resolvedMenu = menuObj.menu.map(cat => {
      const resolvedItems = cat.items.map(itemId => foods.find(f => f._id === itemId)).filter(Boolean);
      return {
        _id: cat._id,
        category: cat.category,
        items: resolvedItems
      };
    });
    
    return {
      _id: menuObj._id,
      restaurant: menuObj.restaurant,
      menu: resolvedMenu
    };
  },
  
  createMenu: async (storeId, categoriesData) => {
    await delay(400);
    const newMenuObj = {
      _id: generateId(),
      restaurant: storeId,
      menu: categoriesData.map(cat => ({
        _id: generateId(),
        category: cat.category,
        items: cat.items || []
      }))
    };
    menus.push(newMenuObj);
    saveFile(menusPath, menus);
    return newMenuObj;
  },
  
  deleteMenu: async (menuId) => {
    await delay(300);
    menus = menus.filter(m => m._id !== menuId);
    saveFile(menusPath, menus);
    return true;
  },
  
  addItemToMenu: async (menuId, categoryName, foodId) => {
    await delay(300);
    const menuObj = menus.find(m => m._id === menuId);
    if (menuObj) {
      const categoryObj = menuObj.menu.find(c => c.category === categoryName);
      if (categoryObj) {
        if (!categoryObj.items.includes(foodId)) {
          categoryObj.items.push(foodId);
        }
      } else {
        menuObj.menu.push({
          _id: generateId(),
          category: categoryName,
          items: [foodId]
        });
      }
      saveFile(menusPath, menus);
      return menuObj;
    }
    return null;
  },
  
  // USERS
  getUserByEmail: async (email) => {
    await delay(300);
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  
  getUserById: async (id) => {
    await delay(200);
    return users.find(u => u._id === id);
  },
  
  createUser: async (data) => {
    await delay(500);
    const newUser = {
      _id: generateId(),
      role: "user",
      avatar: {
        public_id: "avatar_placeholder",
        url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
      },
      createdAt: new Date(),
      ...data
    };
    users.push(newUser);
    saveFile(usersPath, users);
    return newUser;
  },
  
  updateUser: async (id, data) => {
    await delay(400);
    const idx = users.findIndex(u => u._id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      saveFile(usersPath, users);
      return users[idx];
    }
    return null;
  },
  
  // COUPONS
  getCoupons: async () => {
    await delay(200);
    return coupons;
  },
  
  getCouponByName: async (name) => {
    await delay(200);
    return coupons.find(c => c.couponName.toUpperCase() === name.toUpperCase());
  },
  
  // ORDERS
  getOrdersByUserId: async (userId) => {
    await delay(500);
    return orders.filter(o => o.user === userId);
  },
  
  getOrderById: async (id) => {
    await delay(300);
    return orders.find(o => o._id === id);
  },
  
  createOrder: async (data) => {
    await delay(600);
    
    // Reduce stock counts of food items locally
    data.orderItems.forEach(item => {
      const food = foods.find(f => f._id === item.fooditem);
      if (food) {
        food.stock = Math.max(0, food.stock - item.quantity);
      }
    });
    saveFile(foodsPath, foods);

    const newOrder = {
      _id: generateId(),
      paymentInfo: {
        id: `stripe_mock_${generateId()}`,
        status: "paid"
      },
      paidAt: new Date(),
      orderStatus: "Processing",
      createdAt: new Date(),
      ...data
    };
    orders.unshift(newOrder);
    saveFile(ordersPath, orders);
    return newOrder;
  },

  getCartByUserId: async (userId) => {
    await delay(200);
    const cart = carts.find(c => String(c.user) === String(userId));
    if (!cart) return null;
    
    // Populate items and restaurant
    const populatedItems = cart.items.map(item => {
      const food = foods.find(f => f._id === String(item.foodItem));
      return {
        _id: item._id,
        foodItem: food ? {
          _id: food._id,
          name: food.name,
          price: food.price,
          images: food.images
        } : null,
        quantity: item.quantity
      };
    }).filter(item => item.foodItem !== null);
    
    const rest = restaurants.find(r => r._id === String(cart.restaurant));
    
    return {
      _id: cart._id,
      user: cart.user,
      restaurant: rest ? {
        _id: rest._id,
        name: rest.name
      } : null,
      items: populatedItems,
      createdAt: cart.createdAt
    };
  },
  
  saveCart: async (userId, restaurantId, items) => {
    await delay(300);
    let idx = carts.findIndex(c => String(c.user) === String(userId));
    const cartObj = {
      _id: generateId(),
      user: userId,
      restaurant: restaurantId,
      items: items.map(item => ({
        _id: generateId(),
        foodItem: item.foodItem,
        quantity: item.quantity
      })),
      createdAt: new Date()
    };
    if (idx !== -1) {
      carts[idx] = cartObj;
    } else {
      carts.push(cartObj);
    }
    saveFile(cartsPath, carts);
    return cartObj;
  },
  
  deleteCart: async (userId) => {
    await delay(200);
    carts = carts.filter(c => String(c.user) !== String(userId));
    saveFile(cartsPath, carts);
    return true;
  }
};
