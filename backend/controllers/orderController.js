const mockDb = require("../services/mockDatabase");
const ErrorHandler = require("../utils/errorHandler");
const catchAsyncErrors = require("../middlewares/catchAsyncErrors");

// Create a new order   =>  /api/v1/order/new
exports.newOrder = catchAsyncErrors(async (req, res, next) => {
  const { session_id } = req.body;

  // Simulate stripe checkout session details offline
  const session = {
    shipping_details: {
      address: {
        line1: "123 Gourmet St",
        city: "Bangalore",
        postal_code: "560001",
        country: "India"
      }
    },
    customer_details: {
      phone: "9876543210"
    },
    payment_intent: `pi_mock_${Date.now()}`,
    payment_status: "paid",
    shipping_cost: {
      amount_subtotal: 4000 // Rs. 40
    },
    amount_subtotal: 50000,
    amount_total: 54000
  };

  const cart = await mockDb.getCartByUserId(req.user._id);
  if (!cart) {
    return next(new ErrorHandler("No cart found to place order", 400));
  }

  let deliveryInfo = {
    address: session.shipping_details.address.line1,
    city: session.shipping_details.address.city,
    phoneNo: session.customer_details.phone,
    postalCode: session.shipping_details.address.postal_code,
    country: session.shipping_details.address.country,
  };

  let orderItems = cart.items.map((item) => ({
    name: item.foodItem.name,
    quantity: item.quantity,
    image: item.foodItem.images[0].url,
    price: item.foodItem.price,
    fooditem: item.foodItem._id,
  }));

  let paymentInfo = {
    id: session.payment_intent,
    status: session.payment_status,
  };

  const itemsPrice = cart.items.reduce((sum, item) => sum + (item.foodItem.price * item.quantity), 0);
  const taxPrice = parseFloat((itemsPrice * 0.05).toFixed(2));
  const deliveryCharge = itemsPrice > 500 ? 0 : 40;
  const finalTotal = itemsPrice + taxPrice + deliveryCharge;

  const order = await mockDb.createOrder({
    orderItems,
    deliveryInfo,
    paymentInfo,
    deliveryCharge,
    itemsPrice,
    finalTotal,
    user: req.user._id,
    restaurant: {
      _id: cart.restaurant._id,
      name: cart.restaurant.name
    },
    paidAt: new Date(),
  });

  await mockDb.deleteCart(req.user._id);

  res.status(200).json({
    success: true,
    order,
  });
});

// Get single order   =>   /api/v1/orders/:id
exports.getSingleOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await mockDb.getOrderById(req.params.id);

  if (!order) {
    return next(new ErrorHandler("No Order found with this ID", 404));
  }

  res.status(200).json({
    success: true,
    order,
  });
});

// Get logged in user orders   =>   /api/v1/orders/me
exports.myOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await mockDb.getOrdersByUserId(req.user._id);

  res.status(200).json({
    success: true,
    orders,
  });
});

// Get all orders - ADMIN  =>   /api/v1/admin/orders/
exports.allOrders = catchAsyncErrors(async (req, res, next) => {
  const ordersList = require("../mock-data/orders.json");

  let totalAmount = 0;
  ordersList.forEach((order) => {
    totalAmount += order.finalTotal;
  });

  res.status(200).json({
    success: true,
    totalAmount,
    orders: ordersList,
  });
});
