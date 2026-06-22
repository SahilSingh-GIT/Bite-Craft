exports.generateDishDescription = async ({
  name,
  category,
  spiceLevel,
  price,
}) => {
  // Artificial delay to simulate processing
  await new Promise(resolve => setTimeout(resolve, 800));

  const tags = [category, spiceLevel === "Spicy" ? "Hot" : "Mild", "Gourmet"];
  const allergens = category.toLowerCase().includes("pizza") || category.toLowerCase().includes("pasta") 
    ? ["Gluten", "Dairy"] 
    : ["None"];

  return {
    description: `Expertly crafted dish of ${name} belonging to the ${category} selection, finished to a balanced ${spiceLevel.toLowerCase()} taste profile. Made to order by our kitchen partner using select local spices.`,
    tags: tags,
    allergens: allergens,
    serves: "Serves 1-2",
    bestFor: ["Lunch", "Dinner"]
  };
};