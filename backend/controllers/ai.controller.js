const catchAsync = require("../middlewares/catchAsyncErrors");
const aiService = require("../services/ai.service");
const mockDb = require("../services/mockDatabase");

exports.generateFoodAI = catchAsync(async (req, res) => {
  const { name, category, spiceLevel, price } = req.body;
  if (!name || !category || !spiceLevel || !price) {
    return res.status(400).json({
      success: false,
      message: "name, category, spiceLevel and price are required",
    });
  }

  const aiData = await aiService.generateDishDescription({
    name,
    category,
    spiceLevel,
    price,
  });

  res.status(200).json({
    success: true,
    data: aiData,
  });
});

exports.generateAndSaveFoodAI = catchAsync(async (req, res) => {
  const { foodId } = req.params;

  const food = await mockDb.getFoodItemById(foodId);
  if (!food) {
    return res.status(404).json({
      success: false,
      message: "Food item not found",
    });
  }

  const aiData = await aiService.generateDishDescription({
    name: food.name,
    category: food.category || "Veg",
    spiceLevel: food.spiceLevel || "Medium",
    price: food.price,
  });

  await mockDb.updateFoodItem(foodId, {
    aiDescription: aiData.description,
    aiTags: aiData.tags,
    aiAllergens: aiData.allergens,
    aiServes: aiData.serves,
    aiBestFor: aiData.bestFor,
  });

  res.status(200).json({
    success: true,
    message: "AI metadata generated and saved",
    data: aiData,
  });
});

exports.analyzeRestaurantReviews = catchAsync(async (req, res) => {
  try {
    const { id } = req.params;
    const restaurant = await mockDb.getRestaurantById(id);

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    if (!restaurant.reviews.length) {
      return res.status(400).json({ message: "No reviews to analyze" });
    }

    const { analyzeReviewsWithAI } = require("../services/aiReviewAnalyzer");
    const aiData = await analyzeReviewsWithAI(restaurant.reviews);

    await mockDb.updateRestaurantReviews(
      id,
      restaurant.reviews,
      restaurant.ratings,
      restaurant.numOfReviews
    );

    res.status(200).json({ success: true, aiData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

exports.addReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { name, rating, Comment } = req.body;

  const restaurant = await mockDb.getRestaurantById(id);

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: "Restaurant not found",
    });
  }

  // Add Review
  restaurant.reviews.push({
    name,
    rating,
    Comment,
    createdAt: new Date(),
  });

  const numOfReviews = restaurant.reviews.length;
  const totalRatings = restaurant.reviews.reduce(
    (sum, review) => sum + review.rating,
    0
  );
  const ratings = totalRatings / numOfReviews;

  const updatedRest = await mockDb.updateRestaurantReviews(
    id,
    restaurant.reviews,
    ratings,
    numOfReviews
  );

  res.status(200).json({
    success: true,
    message: "Review Added Successfully",
    restaurant: updatedRest,
  });
});