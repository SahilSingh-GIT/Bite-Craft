const mockDb = require("../services/mockDatabase");
const ErrorHandler = require("../utils/errorHandler");
const catchAsync = require("../middlewares/catchAsyncErrors");

exports.createCoupon = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: "success",
    data: req.body,
  });
});

exports.getCoupon = catchAsync(async (req, res, next) => {
  const coupons = await mockDb.getCoupons();
  res.status(200).json({
    status: "success",
    data: coupons,
  });
});

exports.updateCoupon = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: "success",
    data: req.body,
  });
});

exports.deleteCoupon = catchAsync(async (req, res, next) => {
  res.status(204).json({
    status: "success",
  });
});

exports.couponValidate = catchAsync(async (req, res, next) => {
  const { couponCode, cartItemsTotalAmount } = req.body;

  const coupons = await mockDb.getCoupons();
  
  const processedCoupons = coupons.map(c => {
    const isEligible = cartItemsTotalAmount >= c.minAmount;
    const discountAmt = cartItemsTotalAmount * (c.discount / 100);
    const cappedDiscount = c.maxDiscount ? Math.min(discountAmt, c.maxDiscount) : discountAmt;
    const finalTotal = isEligible ? (cartItemsTotalAmount - cappedDiscount) : cartItemsTotalAmount;
    const message = isEligible ? "" : `add ₹ ${(c.minAmount - cartItemsTotalAmount).toFixed(2)} more to avail this offer`;
    
    return {
      subTitle: c.subTitle,
      couponName: c.couponName,
      details: c.details,
      minAmount: c.minAmount,
      finalTotal: parseFloat(finalTotal.toFixed(2)),
      message: message
    };
  });

  res.status(200).json({
    status: "success",
    data: processedCoupons,
  });
});
