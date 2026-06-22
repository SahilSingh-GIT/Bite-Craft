const fs = require("fs");
const path = require("path");

const mockDataDir = path.join(__dirname, "..", "mock-data");
if (!fs.existsSync(mockDataDir)) {
  fs.mkdirSync(mockDataDir);
}

// Helper to generate custom hex ObjectIds
const generateId = () => {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
};

const cuisines = [
  "Italian", "Indian", "Chinese", "Japanese", "Mexican", 
  "American Fast Food", "Healthy Salads", "Desserts & Bakery", "Asian Fusion"
];

const restaurantNames = [
  "Bella Italia", "Tandoori Flames", "Golden Dragon", "Sakura Sushi Bar", 
  "Taco Fiesta", "Burger Haven", "Green & Crisp", "Sweet Treat Bakery",
  "Asian Street Food", "Pizzeria Napoli", "Royal Biryani House", "Wok N Roll",
  "Kyoto Zen", "El Sombrero", "The Daily Grind", "Lean & Green",
  "Cupcake Corner", "Noodle Station", "Curry Leaf", "Mama's Kitchen",
  "Spice Junction", "Szechuan Palace", "Tokyo Diner", "Burrito Bandits",
  "Buns & Brews", "Salad Stop", "The Chocolate Factory", "Panda Express",
  "Trattoria Toscana", "Biryani Bistro", "Dim Sum Parlor", "Sushi Express",
  "Cantina Mexicana", "Slider Station", "Juice Press", "Cookie Dough Co",
  "Red Lantern", "Olive Garden Cafe", "Delhi Durbar", "Great Wall",
  "Wasabi Grill", "Taqueria Express", "Waffle House", "Organica",
  "Noodle Bar", "Tikka Town", "Chow Mein Express", "Izakaya Tokyo",
  "La Cucina", "Punjab Grill", "Hao Chi", "Matsuri Sushi"
];

const addresses = [
  "123 Gourmet St, Foodville", "456 Masala Rd, Currytown", "789 Wok Way, Chinatown",
  "101 Wasabi Blvd, Little Tokyo", "202 Salsa Ave, Mexico City", "303 Fryer Ln, Burger City",
  "404 Leafy Rd, Greentown", "505 Sugar St, Sweetville", "606 Bamboo Grove, Beijing",
  "707 Crust Rd, Naples", "808 Dumpling Lane, Shanghai", "909 Taco Plaza, Guadalajara"
];

const imageMap = {
  Italian: [
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop"
  ],
  Indian: [
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500&auto=format&fit=crop"
  ],
  Chinese: [
    "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&auto=format&fit=crop"
  ],
  Japanese: [
    "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=500&auto=format&fit=crop"
  ],
  Mexican: [
    "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?w=500&auto=format&fit=crop"
  ],
  "American Fast Food": [
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1571066811602-71683a3f680d?w=500&auto=format&fit=crop"
  ],
  "Healthy Salads": [
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop"
  ],
  "Desserts & Bakery": [
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop"
  ],
  "Asian Fusion": [
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1552611052-33e04de081de?w=500&auto=format&fit=crop"
  ]
};

// Generate 52 Restaurants
const restaurants = [];
const categoriesMap = {}; // mapping store to categories
const menus = [];

for (let i = 0; i < 52; i++) {
  const cuisine = cuisines[i % cuisines.length];
  const name = restaurantNames[i];
  const images = imageMap[cuisine] || imageMap["Italian"];
  const selectedImage = images[i % images.length];
  const id = generateId();

  const reviews = [
    { name: "Suresh Kumar", rating: 5, Comment: "Absolutely delicious! Authentically prepared and super fresh.", createdAt: new Date() },
    { name: "Anjali Gupta", rating: 4, Comment: "Great portions, the spice levels are balanced perfectly.", createdAt: new Date() },
    { name: "David Miller", rating: 4, Comment: "Fast checkout and neat packaging. Will order again.", createdAt: new Date() }
  ];

  const ratingAvg = (13 / 3).toFixed(1);

  restaurants.push({
    _id: id,
    name: name,
    isVeg: i % 4 === 0, // 25% Pure Veg restaurants
    address: addresses[i % addresses.length],
    ratings: parseFloat(ratingAvg),
    numOfReviews: 3,
    location: {
      type: "Point",
      coordinates: [12.9715987 + (Math.random() - 0.5) * 0.1, 77.5945627 + (Math.random() - 0.5) * 0.1] // Bangalore lat/lng variance
    },
    reviews: reviews,
    reviewSentiment: "positive",
    reviewSummaryBullets: [
      "Excellent authentic tastes praised by patrons",
      "Perfect portions and balanced spice notes",
      "Neat packaging and rapid dispatch times"
    ],
    reviewTopMentions: ["Fresh", "PortionSize", "FastDelivery", "BalancedSpice"],
    images: [{ public_id: `rest_${id}`, url: selectedImage }],
    createdAt: new Date()
  });
}

// Generate Food Categories and Items
const dishTypes = {
  Italian: [
    { name: "Margherita Pizza", price: 299, desc: "Classic tomato sauce, fresh mozzarella, basil and olive oil.", cat: "Pizza" },
    { name: "Pepperoni Delight Pizza", price: 399, desc: "Loaded with spicy pepperoni slices, mozzarella cheese, and pizza herbs.", cat: "Pizza" },
    { name: "Penne Alfredo Pasta", price: 320, desc: "Rich cream sauce, Parmesan cheese, and garlic tossed with penne.", cat: "Pasta" },
    { name: "Spaghetti Carbonara", price: 340, desc: "Crispy pancetta, egg yolks, black pepper, and Pecorino Romano.", cat: "Pasta" },
    { name: "Tiramisu Classic", price: 180, desc: "Espresso-soaked ladyfingers layered with whipped mascarpone cream.", cat: "Dessert" },
    { name: "Garlic Bread with Cheese", price: 140, desc: "Toasted baguettes brushed with garlic butter and melted mozzarella.", cat: "Sides" },
    { name: "Bruschetta Pomodoro", price: 150, desc: "Grilled bread rubbed with garlic and topped with tomatoes, olive oil, and herbs.", cat: "Sides" },
    { name: "Four Cheese Lasagna", price: 360, desc: "Layers of pasta sheet with ricotta, mozzarella, parmesan, gorgonzola, and marinara.", cat: "Pasta" }
  ],
  Indian: [
    { name: "Chicken Biryani", price: 350, desc: "Basmati rice layered with spiced chicken, saffron, and mint.", cat: "Biryani" },
    { name: "Paneer Butter Masala", price: 280, desc: "Paneer cubes cooked in a rich, creamy, and mildly sweet tomato gravy.", cat: "Curries" },
    { name: "Dal Makhani", price: 220, desc: "Black lentils simmered overnight with butter, cream, and warm spices.", cat: "Curries" },
    { name: "Butter Naan", price: 60, desc: "Soft leavened tandoor-baked flatbread brushed with butter.", cat: "Bread" },
    { name: "Gulab Jamun", price: 90, desc: "Warm milk-solid dumplings soaked in rose-cardamom sugar syrup.", cat: "Dessert" },
    { name: "Veg Samosa (2 pcs)", price: 80, desc: "Crispy pastry pockets filled with spiced potatoes and green peas.", cat: "Sides" },
    { name: "Mutton Rogan Josh", price: 420, desc: "Slow-cooked mutton in a rich gravy flavored with Kashmiri red chilies and spices.", cat: "Curries" },
    { name: "Garlic Garlic Roti", price: 50, desc: "Whole wheat flatbread topped with minced garlic and baked in a tandoor.", cat: "Bread" }
  ],
  Chinese: [
    { name: "Hakka Noodles (Veg)", price: 190, desc: "Stir-fried noodles with crisp bell peppers, cabbage, and soy sauce.", cat: "Noodles" },
    { name: "Schezwan Chicken", price: 290, desc: "Crispy chicken tossed in fiery Schezwan sauce, dry red chilies, and scallions.", cat: "Chinese Specialties" },
    { name: "Veg Spring Rolls", price: 150, desc: "Crispy fried wraps packed with stir-fried julienned vegetables.", cat: "Sides" },
    { name: "Manchow Soup", price: 120, desc: "Spiced hot-and-sour vegetable broth topped with crunchy fried noodles.", cat: "Soup" },
    { name: "Chilli Paneer Dry", price: 270, desc: "Paneer chunks stir-fried with capsicum, onions, soy sauce, and green chillies.", cat: "Chinese Specialties" },
    { name: "Fried Rice (Veg)", price: 180, desc: "Classic wok-tossed long grain rice with finely diced fresh vegetables.", cat: "Noodles" },
    { name: "Chicken Fried Rice", price: 210, desc: "Wok-tossed rice with shredded chicken, eggs, and light seasoning.", cat: "Noodles" },
    { name: "Veg Manchurian Dry", price: 240, desc: "Deep-fried vegetable balls tossed in tangy, spicy Manchurian sauce.", cat: "Chinese Specialties" }
  ],
  Japanese: [
    { name: "California Roll (8 pcs)", price: 380, desc: "Crab sticks, avocado, cucumber rolled with sesame seeds.", cat: "Sushi" },
    { name: "Salmon Nigiri (4 pcs)", price: 420, desc: "Fresh raw salmon sliced over seasoned vinegared sushi rice.", cat: "Sushi" },
    { name: "Chicken Katsu Curry", price: 390, desc: "Crispy breaded chicken cutlet served with thick Japanese curry sauce and rice.", cat: "Platters" },
    { name: "Miso Soup", price: 100, desc: "Traditional dashi broth with seaweed, soft silken tofu cubes, and green onion.", cat: "Soup" },
    { name: "Tempura Platter (6 pcs)", price: 340, desc: "Light and crispy batter-fried prawns and seasonal vegetables served with dipping sauce.", cat: "Platters" },
    { name: "Spicy Tuna Roll", price: 399, desc: "Spicy minced tuna, cucumber, and spicy mayo rolled in sushi rice.", cat: "Sushi" }
  ],
  Mexican: [
    { name: "Loaded Beef Nachos", price: 260, desc: "Tortilla chips loaded with spiced beef, hot cheese sauce, guacamole, and sour cream.", cat: "Snacks" },
    { name: "Chicken Quesadilla", price: 280, desc: "Grilled flour tortilla folded with shredded chicken, peppers, and melted cheese.", cat: "Specialties" },
    { name: "Veggie Burrito Bowl", price: 270, desc: "Cilantro rice, black beans, corn salsa, pico de gallo, and fresh guac.", cat: "Specialties" },
    { name: "Crispy Fish Tacos (3 pcs)", price: 299, desc: "Soft corn tortillas stuffed with crispy fish, shredded cabbage, and chipotle lime cream.", cat: "Specialties" },
    { name: "Sweet Cinnamon Churros", price: 140, desc: "Golden fried dough pastry dusted with cinnamon sugar and served with hot chocolate sauce.", cat: "Dessert" }
  ],
  "American Fast Food": [
    { name: "Classic Cheeseburger", price: 199, desc: "Flame-grilled beef patty, cheddar, lettuce, tomato, pickles, and signature house sauce.", cat: "Burgers" },
    { name: "Spicy Crispy Chicken Burger", price: 220, desc: "Crispy breaded chicken breast fillet with spicy mayo and iceberg lettuce.", cat: "Burgers" },
    { name: "Barbeque Chicken Wings", price: 240, desc: "Tender fried chicken wings tossed in smoky hickory BBQ sauce.", cat: "Wings" },
    { name: "French Fries Large", price: 110, desc: "Golden crinkled potatoes seasoned with sea salt.", cat: "Sides" },
    { name: "Double Bacon Burger", price: 280, desc: "Two beef patties, double cheddar cheese, crispy bacon, onion rings, and BBQ dressing.", cat: "Burgers" }
  ],
  "Healthy Salads": [
    { name: "Greek Salad", price: 240, desc: "Crisp cucumbers, ripe tomatoes, red onions, kalamata olives, and block feta cheese.", cat: "Salads" },
    { name: "Chicken Caesar Salad", price: 280, desc: "Romaine lettuce, grilled chicken breast, herb croutons, and Caesar dressing.", cat: "Salads" },
    { name: "Quinoa Veggie Bowl", price: 290, desc: "Fluffy quinoa, roast vegetables, chickpeas, pumpkin seeds, and tahini drizzle.", cat: "Salads" },
    { name: "Avocado Toast with Egg", price: 260, desc: "Toasted sourdough topped with mashed avocado, cherry tomatoes, and a poached egg.", cat: "Salads" }
  ],
  "Desserts & Bakery": [
    { name: "Red Velvet Pastry", price: 120, desc: "Soft crimson sponge cake with layers of smooth vanilla cream cheese frosting.", cat: "Cakes" },
    { name: "Chocolate Truffle Cake (Half Kg)", price: 499, desc: "Rich and moist dark chocolate layers iced with premium chocolate ganache.", cat: "Cakes" },
    { name: "Warm Fudge Brownie", price: 110, desc: "Chewy double chocolate brownie served warm.", cat: "Dessert" },
    { name: "Blueberry Muffin", price: 90, desc: "Fluffy golden muffin bursting with sweet blueberries.", cat: "Bakery" },
    { name: "New York Cheesecake Slice", price: 199, desc: "Rich and creamy baked cheesecake slice on a graham cracker crust.", cat: "Cakes" }
  ],
  "Asian Fusion": [
    { name: "Thai Green Curry (Veg)", price: 310, desc: "Classic aromatic coconut curry with exotic vegetables and basil. Served with jasmine rice.", cat: "Specialties" },
    { name: "Kung Pao Paneer", price: 290, desc: "Stir-fried paneer cubes, dried red peppers, and roasted peanuts in ginger-garlic sauce.", cat: "Specialties" },
    { name: "Pad Thai Noodles", price: 280, desc: "Flat rice noodles stir-fried with tofu, eggs, bean sprouts, crushed peanuts, and tamarind.", cat: "Noodles" }
  ]
};

const foodItems = [];

// For each restaurant, generate menus
restaurants.forEach((restaurant, rIdx) => {
  const cuisine = cuisines[rIdx % cuisines.length];
  const itemsPool = dishTypes[cuisine] || dishTypes["Italian"];
  
  // A menu record connects the categories
  const categoriesInStore = {};

  itemsPool.forEach((item, fIdx) => {
    const foodId = generateId();
    
    const allergensMap = {
      Pizza: ["Gluten", "Dairy"],
      Pasta: ["Gluten", "Dairy"],
      Biryani: ["Dairy"],
      Curries: ["Dairy", "Nuts"],
      Dessert: ["Dairy", "Gluten", "Egg"],
      Sushi: ["Soy", "Seafood"],
      Burgers: ["Gluten", "Dairy"]
    };

    const isVeg = restaurant.isVeg || (item.name.toLowerCase().includes("veg") || item.name.toLowerCase().includes("paneer") || item.name.toLowerCase().includes("dal") || item.name.toLowerCase().includes("salad") || item.name.toLowerCase().includes("tiramisu") || item.name.toLowerCase().includes("red velvet") || item.name.toLowerCase().includes("brownie") || item.name.toLowerCase().includes("muffin") || item.name.toLowerCase().includes("margherita") || item.name.toLowerCase().includes("garlic bread"));

    const tags = [cuisine, item.cat, isVeg ? "Veg" : "Non-Veg"];
    if (item.price > 300) tags.push("Premium");

    const foodObj = {
      _id: foodId,
      name: `${restaurant.name}'s ${item.name}`,
      price: item.price,
      description: item.desc,
      ratings: parseFloat((4 + Math.random()).toFixed(1)),
      images: [{
        public_id: `food_${foodId}`,
        url: imageMap[cuisine][(fIdx) % imageMap[cuisine].length]
      }],
      stock: 20 + (fIdx * 5),
      restaurant: restaurant._id,
      numOfReviews: 12 + fIdx,
      reviews: [
        { name: "Aditi Sen", rating: 4, Comment: "Loved it! Absolutely delicious." },
        { name: "Rahul Verma", rating: 5, Comment: "One of the best versions of this dish in town." }
      ],
      aiDescription: `A premium, freshly-crafted ${item.name} prepared by the expert chefs of ${restaurant.name}. Combining fine ${cuisine} culinary techniques with hand-picked local ingredients.`,
      aiTags: tags,
      aiAllergens: allergensMap[item.cat] || ["None"],
      aiServes: item.name.toLowerCase().includes("half") || item.name.toLowerCase().includes("kg") ? "Serves 3-4" : "Serves 1-2",
      aiBestFor: ["Lunch", "Dinner"],
      createdAt: new Date()
    };

    foodItems.push(foodObj);

    if (!categoriesInStore[item.cat]) {
      categoriesInStore[item.cat] = [];
    }
    categoriesInStore[item.cat].push(foodId);
  });

  // Create menu structure
  const menuCategories = Object.keys(categoriesInStore).map((catName) => ({
    _id: generateId(),
    category: catName,
    items: categoriesInStore[catName]
  }));

  menus.push({
    _id: generateId(),
    restaurant: restaurant._id,
    menu: menuCategories
  });
});

// Generate 100+ Users
const users = [];
const roles = ["user", "admin"];
const names = [
  "Amit Patel", "Priya Nair", "Vikram Singh", "Neha Sharma", "Siddharth Rao",
  "Aditi Bhat", "Rohan Das", "Kirti Joshi", "Sanjay Sen", "Meera Pillai",
  "John Smith", "Emma Watson", "Oliver Twist", "Bruce Wayne", "Clark Kent",
  "Tony Stark", "Peter Parker", "Diana Prince", "Steve Rogers", "Natasha Romanoff",
  "Abhishek", "Deepika", "Ranbeer", "Alia", "Karan", "Kareena", "Salman", "Aamir",
  "Shahrukh", "Katrina", "Hritik", "Priyanka", "Virat", "Anushka", "MS Dhoni",
  "Sachin", "Kapil", "Sunil", "Ravi", "Sourav", "Rahul Dravid", "Jasprit", "Rohit",
  "Hardik", "KLRahul", "Rishabh", "Shreyas", "Yuzvendra", "Ravindra", "Axar",
  "Rami", "Geeta", "Babita", "Phogat", "Sindhu", "Mary Kom", "Mirabai", "Lovlina",
  "Neeraj", "Chopra", "Abhinav", "Leander", "Mahesh", "Sania", "Milkha", "Dhyan"
];

// Seed basic customer
users.push({
  _id: "603d2b2f8a4f8812c8b8f889",
  name: "Gourmet Guest",
  email: "user@example.com",
  password: "password123", // in-memory matches plain text
  phoneNumber: "9876543210",
  avatar: { public_id: "avatar_user", url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" },
  role: "user",
  createdAt: new Date("2026-01-01")
});

// Seed basic admin
users.push({
  _id: "603d2b2f8a4f8812c8b8f890",
  name: "Admin Executive",
  email: "admin@example.com",
  password: "adminpassword",
  phoneNumber: "9999988888",
  avatar: { public_id: "avatar_admin", url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150" },
  role: "admin",
  createdAt: new Date("2026-01-01")
});

// Add another 100 fake users
for (let i = 0; i < 105; i++) {
  const userId = generateId();
  const name = names[i % names.length] + " " + String(i);
  const email = `user${i}@bitecraft.com`;

  users.push({
    _id: userId,
    name: name,
    email: email,
    password: "password123",
    phoneNumber: `987654${1000 + i}`,
    avatar: {
      public_id: `avatar_${userId}`,
      url: `https://images.unsplash.com/photo-${1500000000000 + (i * 10000)}?w=150`
    },
    role: i < 5 ? "admin" : "user", // First 5 are admins
    createdAt: new Date(Date.now() - (i * 24 * 60 * 60 * 1000))
  });
}

// Generate Coupons
const coupons = [
  { _id: generateId(), couponName: "WELCOME50", subTitle: "50% Off First Order", minAmount: 200, maxDiscount: 150, discount: 50, details: "Valid on all restaurants. Maximum discount is Rs. 150.", expire: new Date("2028-12-31") },
  { _id: generateId(), couponName: "BITE30", subTitle: "30% Off up to Rs.100", minAmount: 150, maxDiscount: 100, discount: 30, details: "Valid on orders above Rs. 150.", expire: new Date("2028-12-31") },
  { _id: generateId(), couponName: "GOLDFOOD", subTitle: "Flat Rs. 75 Off", minAmount: 300, maxDiscount: 75, discount: 25, details: "Special discount for premium dining.", expire: new Date("2028-12-31") }
];

// Generate 100+ Previous Orders
const orders = [];
const cities = ["Bangalore", "Mumbai", "Delhi", "Chennai", "Hyderabad", "Kolkata"];
const phoneNos = ["9876543210", "9988776655", "9123456789", "9567890123"];
const postCodes = ["560001", "400001", "110001", "600001", "500001", "700001"];

for (let i = 0; i < 112; i++) {
  const orderId = generateId();
  const randUser = users[20 + (i % 80)]; // assign to general users
  const randRest = restaurants[i % restaurants.length];
  
  // Grab a couple of food items from this restaurant
  const restFoods = foodItems.filter(f => f.restaurant === randRest._id);
  const selectedFoods = restFoods.slice(0, 2);
  
  if (!selectedFoods.length) continue;

  const orderItems = selectedFoods.map(food => ({
    _id: generateId(),
    name: food.name,
    quantity: (i % 2) + 1,
    image: food.images[0].url,
    price: food.price,
    fooditem: food._id
  }));

  const itemsPrice = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxPrice = parseFloat((itemsPrice * 0.05).toFixed(2));
  const deliveryCharge = itemsPrice > 500 ? 0 : 40;
  const finalTotal = itemsPrice + taxPrice + deliveryCharge;

  const statuses = ["Delivered", "Delivered", "Delivered", "Delivered", "Cancelled", "Processing"];
  const status = statuses[i % statuses.length];

  orders.push({
    _id: orderId,
    deliveryInfo: {
      address: addresses[i % addresses.length],
      city: cities[i % cities.length],
      phoneNo: phoneNos[i % phoneNos.length],
      postalCode: postCodes[i % postCodes.length],
      country: "India"
    },
    restaurant: {
      _id: randRest._id,
      name: randRest.name
    },
    user: randUser._id,
    orderItems: orderItems,
    paymentInfo: {
      id: `stripe_session_${orderId}`,
      status: "paid"
    },
    paidAt: new Date(Date.now() - (i * 12 * 60 * 60 * 1000)),
    itemsPrice: itemsPrice,
    taxPrice: taxPrice,
    deliveryCharge: deliveryCharge,
    finalTotal: finalTotal,
    orderStatus: status,
    deliveredAt: status === "Delivered" ? new Date(Date.now() - (i * 12 * 60 * 60 * 1000) + 30 * 60 * 1000) : null,
    createdAt: new Date(Date.now() - (i * 12 * 60 * 60 * 1000))
  });
}

// Write arrays to files
fs.writeFileSync(path.join(mockDataDir, "restaurants.json"), JSON.stringify(restaurants, null, 2));
fs.writeFileSync(path.join(mockDataDir, "foods.json"), JSON.stringify(foodItems, null, 2));
fs.writeFileSync(path.join(mockDataDir, "menus.json"), JSON.stringify(menus, null, 2));
fs.writeFileSync(path.join(mockDataDir, "users.json"), JSON.stringify(users, null, 2));
fs.writeFileSync(path.join(mockDataDir, "orders.json"), JSON.stringify(orders, null, 2));
fs.writeFileSync(path.join(mockDataDir, "coupons.json"), JSON.stringify(coupons, null, 2));

console.log("Mock data generated successfully!");
console.log(`Generated: ${restaurants.length} restaurants`);
console.log(`Generated: ${foodItems.length} food items`);
console.log(`Generated: ${menus.length} menu mappings`);
console.log(`Generated: ${users.length} users`);
console.log(`Generated: ${orders.length} orders`);
console.log(`Generated: ${coupons.length} coupons`);
