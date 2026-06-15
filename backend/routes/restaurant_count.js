const express = require("express");
const router = express.Router();
const mockDb = require("../services/mockDatabase");

router.get("/count", async (req, res) => {
  try {
    const restaurants = await mockDb.getRestaurants();
    res.json({ count: restaurants.length });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Unable to fetch the number of restaurants." });
  }
});

module.exports = router;
