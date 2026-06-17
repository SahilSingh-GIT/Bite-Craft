const mockDb = require("../services/mockDatabase");

async function addItemToCart(req, res) {
  const { userId, foodItemId, restaurantId, quantity } = req.body;

  try {
    const foodItem = await mockDb.getFoodItemById(foodItemId);
    if (!foodItem) {
      return res.status(404).json({ message: "Food item not found" });
    }

    const restaurant = await mockDb.getRestaurantById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    let cart = await mockDb.getCartByUserId(userId);
    let itemsList = [];

    if (cart) {
      if (cart.restaurant._id !== restaurantId) {
        itemsList = [{ foodItem: foodItemId, quantity }];
      } else {
        // Map back to unpopulated items list
        itemsList = cart.items.map(item => ({
          foodItem: item.foodItem._id,
          quantity: item.quantity
        }));
        const itemIndex = itemsList.findIndex(
          (item) => item.foodItem === foodItemId
        );
        if (itemIndex > -1) {
          itemsList[itemIndex].quantity += quantity;
        } else {
          itemsList.push({ foodItem: foodItemId, quantity });
        }
      }
    } else {
      itemsList = [{ foodItem: foodItemId, quantity }];
    }

    await mockDb.saveCart(userId, restaurantId, itemsList);
    const updatedCart = await mockDb.getCartByUserId(userId);

    res.status(200).json({ message: "Cart updated", cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// Update Cart
async function updateCartItemQuantity(req, res) {
  const { userId, foodItemId, quantity } = req.body;

  try {
    let cart = await mockDb.getCartByUserId(userId);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemsList = cart.items.map(item => ({
      foodItem: item.foodItem._id,
      quantity: item.quantity
    }));

    const itemIndex = itemsList.findIndex(
      (item) => item.foodItem === foodItemId
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Food item not found in cart" });
    }

    itemsList[itemIndex].quantity = quantity;
    await mockDb.saveCart(userId, cart.restaurant._id, itemsList);
    const updatedCart = await mockDb.getCartByUserId(userId);

    res.status(200).json({ message: "Cart item quantity updated", cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// Delete cart
async function deleteCartItem(req, res) {
  const { userId, foodItemId } = req.body;

  try {
    let cart = await mockDb.getCartByUserId(userId);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemsList = cart.items.map(item => ({
      foodItem: item.foodItem._id,
      quantity: item.quantity
    }));

    const itemIndex = itemsList.findIndex(
      (item) => item.foodItem === foodItemId
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Food item not found in cart" });
    }

    itemsList.splice(itemIndex, 1);

    if (itemsList.length === 0) {
      await mockDb.deleteCart(userId);
      return res.status(200).json({ message: "Cart deleted" });
    } else {
      await mockDb.saveCart(userId, cart.restaurant._id, itemsList);
      const updatedCart = await mockDb.getCartByUserId(userId);
      res.status(200).json({ message: "Cart item deleted", cart: updatedCart });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// Fetch cart Item
async function getCartItem(req, res) {
  const userId = req.user._id;
  try {
    const cart = await mockDb.getCartByUserId(userId);

    if (!cart) {
      return res.status(404).json({ message: "No cart found" });
    } else {
      return res.status(200).json({ status: "success", data: cart });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

module.exports = {
  addItemToCart,
  updateCartItemQuantity,
  deleteCartItem,
  getCartItem,
};
