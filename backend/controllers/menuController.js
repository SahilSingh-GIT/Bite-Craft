// 🎯 STEP 1: Start with Real-Life Story (VERY IMPORTANT)

// 👩‍🏫 Say:

// “Guys, we already created Menu model…
// Now question is — how will frontend USE it?”

// 👉 Example:

// Show all menus
// Create a menu
// Delete menu
// Add items into menu

// 👉 These actions = Controllers (logic layer)

// 🧠 STEP 2: What We Are Building (NO CODE)

// 👩‍🏫 Ask:

// 👉 “If Swiggy/Zomato works… what operations happen?”

// Students will say:

// ✔ Show menu
// ✔ Add food
// ✔ Delete menu

// 👉 So today we will build:

// Get all menus
// Create menu
// Delete menu
// Add item to menu


const mockDb = require("../services/mockDatabase");
const ErrorHandler = require("../utils/errorHandler");
const catchAsync = require("../middlewares/catchAsyncErrors");

// GET ALL MENUS
exports.getAllMenus = catchAsync(async (req, res, next) => {
  const storeId = req.params.storeId;
  const menu = await mockDb.getMenusByStoreId(storeId);
  const dataList = menu ? [menu] : [];

  res.status(200).json({
    status: "success",
    count: dataList.length,
    data: dataList,
  });
});

// CREATE MENU
exports.createMenu = catchAsync(async (req, res, next) => {
  const menu = await mockDb.createMenu(req.body.restaurant, req.body.menu);

  res.status(201).json({
    status: "success",
    data: menu,
  });
});

// DELETE MENU
exports.deleteMenu = catchAsync(async (req, res, next) => {
  const success = await mockDb.deleteMenu(req.params.menuId);

  if (!success) {
    return next(new ErrorHandler("No document found with that ID", 404));
  }

  res.status(204).json({
    status: "success",
  });
});

// ADD ITEM TO MENU
exports.addItemToMenu = catchAsync(async (req, res, next) => {
  const { category, foodItemId } = req.body;
  const menuId = req.params.menuId;

  if (!menuId) {
    return next(new ErrorHandler("Menu ID is required", 400));
  }

  const menu = await mockDb.addItemToMenu(menuId, category, foodItemId);

  if (!menu) {
    return next(new ErrorHandler("Menu not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: menu,
  });
});