const mockDb = require("../services/mockDatabase");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { promisify } = require("util");

const ErrorHandler = require("../utils/errorHandler");
const catchAsyncErrors = require("../middlewares/catchAsyncErrors");
const sendToken = require("../utils/sendToken");

// Register user
exports.signup = catchAsyncErrors(async (req, res, next) => {
  const { name, email, password, phoneNumber } = req.body;

  let avatar = {
    public_id: "default",
    url: "/images/images.png",
  };

  if (req.body.avatar && req.body.avatar !== "/images/images.png") {
    avatar = {
      public_id: "avatar_custom",
      url: req.body.avatar,
    };
  }

  const existingUser = await mockDb.getUserByEmail(email);
  if (existingUser) {
    return next(new ErrorHandler("User already exists with this email", 400));
  }

  const user = await mockDb.createUser({
    name,
    email,
    password,
    phoneNumber,
    avatar,
  });

  sendToken(user, 200, res);
});

// Login
exports.login = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Please enter email & password", 400));
  }

  const user = await mockDb.getUserByEmail(email);

  if (!user) {
    return next(new ErrorHandler("Invalid Email or Password", 401));
  }

  if (user.password !== password) {
    return next(new ErrorHandler("Invalid Email or Password", 401));
  }

  sendToken(user, 200, res);
});

// Protect Route
exports.protect = catchAsyncErrors(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(
      new ErrorHandler(
        "You are not logged in! Please log in to get access.",
        401
      )
    );
  }

  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  const currentUser = await mockDb.getUserById(decoded.id);

  if (!currentUser) {
    return next(
      new ErrorHandler(
        "User no longer exists. Please login again.",
        401
      )
    );
  }

  req.user = currentUser;
  next();
});

// Get profile
exports.getUserProfile = catchAsyncErrors(async (req, res, next) => {
  const user = await mockDb.getUserById(req.user._id);

  res.status(200).json({
    success: true,
    user,
  });
});

// Update Password
exports.updatePassword = catchAsyncErrors(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
  const user = await mockDb.getUserById(req.user._id);

  if (user.password !== oldPassword) {
    return next(new ErrorHandler("Old password is incorrect", 400));
  }

  await mockDb.updateUser(req.user._id, { password: newPassword });

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});

// Update Profile
exports.updateProfile = catchAsyncErrors(async (req, res, next) => {
  const newUserData = {
    name: req.body.name,
    email: req.body.email,
  };

  if (req.body.avatar && req.body.avatar !== "") {
    newUserData.avatar = {
      public_id: "avatar_custom",
      url: req.body.avatar,
    };
  }

  await mockDb.updateUser(req.user._id, newUserData);

  res.status(200).json({
    success: true,
  });
});

// Forgot Password
exports.forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const user = await mockDb.getUserByEmail(req.body.email);

  if (!user) {
    return next(new ErrorHandler("There is no user with email address.", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Token sent to email! (Mock Sim)",
  });
});

// Reset Password
exports.resetPassword = catchAsyncErrors(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: "Password reset successfully (Mock Sim)",
  });
});

// Logout
exports.logout = catchAsyncErrors(async (req, res, next) => {
  res.cookie("jwt", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: "Logged out",
  });
});