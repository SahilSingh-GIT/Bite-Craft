const catchAsyncErrors = require("../middlewares/catchAsyncErrors");

exports.processPayment = catchAsyncErrors(async (req, res, next) => {
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  res.status(200).json({
    url: `${frontendUrl}/success?session_id=mock_stripe_session_${Date.now()}`
  });
});

exports.sendStripApi = catchAsyncErrors(async (req, res, next) => {
  res.status(200).json({
    stripeApiKey: "pk_test_mock_stripe_key",
  });
});
