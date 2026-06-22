const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;
const JWT_SECRET = 'bitecraft_jwt_secret_2024_offline_demo';
const DATA_DIR = path.join(__dirname, 'data');

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Data Store ─────────────────────────────────────────────────────────────
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function load(file) {
  const p = path.join(DATA_DIR, file);
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}
function save(file, data) {
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

let restaurants = load('restaurants.json');
let foods = load('foods.json');
let users = load('users.json');
let orders = load('orders.json');
let carts = load('carts.json');
const coupons = load('coupons.json');

// ── Auth helpers ───────────────────────────────────────────────────────────
function sendToken(user, res) {
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    sameSite: 'Lax',
  });
  const { password: _p, ...safe } = user;
  return { token, user: safe };
}

function protect(req, res, next) {
  let token = req.cookies?.token;
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find(u => u._id === decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}

// ── AUTH ROUTES ────────────────────────────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const user = {
      _id: genId(), name, email: email.toLowerCase(), password,
      phone: phone || '', role: 'user',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF6B35&color=fff&size=150&bold=true`,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    save('users.json', users);
    const result = sendToken(user, res);
    res.status(201).json({ success: true, ...result });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });
    const result = sendToken(user, res);
    res.json({ success: true, ...result });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.get('/api/auth/me', protect, (req, res) => {
  const { password: _p, ...user } = req.user;
  res.json({ success: true, user });
});

app.get('/api/auth/logout', (req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  res.json({ success: true, message: 'Logged out' });
});

app.put('/api/auth/profile', protect, (req, res) => {
  try {
    const { name, phone } = req.body;
    const idx = users.findIndex(u => u._id === req.user._id);
    if (idx !== -1) {
      if (name) users[idx].name = name;
      if (phone) users[idx].phone = phone;
      save('users.json', users);
    }
    const { password: _p, ...user } = users[idx];
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// ── RESTAURANT ROUTES ──────────────────────────────────────────────────────
app.get('/api/restaurants', (req, res) => {
  try {
    let result = [...restaurants];
    const { keyword, isVeg, sort } = req.query;
    if (keyword && keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      result = result.filter(r =>
        r.name.toLowerCase().includes(kw) ||
        r.cuisine.toLowerCase().includes(kw) ||
        r.address.toLowerCase().includes(kw)
      );
    }
    if (isVeg === 'true') result = result.filter(r => r.isVeg);
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);
    if (sort === 'reviews') result.sort((a, b) => b.numReviews - a.numReviews);
    res.json({ success: true, count: result.length, restaurants: result });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.get('/api/restaurants/:id', (req, res) => {
  const restaurant = restaurants.find(r => r._id === req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  res.json({ success: true, restaurant });
});

app.post('/api/restaurants', protect, adminOnly, (req, res) => {
  try {
    const restaurant = {
      _id: genId(), ...req.body,
      rating: 0, numReviews: 0, reviews: [],
      createdAt: new Date().toISOString()
    };
    restaurants.unshift(restaurant);
    save('restaurants.json', restaurants);
    res.status(201).json({ success: true, restaurant });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.delete('/api/restaurants/:id', protect, adminOnly, (req, res) => {
  restaurants = restaurants.filter(r => r._id !== req.params.id);
  save('restaurants.json', restaurants);
  res.json({ success: true });
});

app.post('/api/restaurants/:id/reviews', protect, (req, res) => {
  try {
    const { rating, comment } = req.body;
    const idx = restaurants.findIndex(r => r._id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    restaurants[idx].reviews = restaurants[idx].reviews || [];
    restaurants[idx].reviews.unshift({
      _id: genId(), name: req.user.name,
      rating: Number(rating), comment: comment || '',
      createdAt: new Date().toISOString()
    });
    const total = restaurants[idx].reviews.reduce((s, r) => s + r.rating, 0);
    restaurants[idx].rating = parseFloat((total / restaurants[idx].reviews.length).toFixed(1));
    restaurants[idx].numReviews = restaurants[idx].reviews.length;
    save('restaurants.json', restaurants);
    res.json({ success: true, restaurant: restaurants[idx] });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// ── FOOD ROUTES ────────────────────────────────────────────────────────────
app.get('/api/restaurants/:id/foods', (req, res) => {
  const restaurantFoods = foods.filter(f => f.restaurantId === req.params.id);
  res.json({ success: true, count: restaurantFoods.length, foods: restaurantFoods });
});

app.post('/api/foods', protect, adminOnly, (req, res) => {
  try {
    const food = { _id: genId(), ...req.body, createdAt: new Date().toISOString() };
    foods.push(food);
    save('foods.json', foods);
    res.status(201).json({ success: true, food });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.delete('/api/foods/:id', protect, adminOnly, (req, res) => {
  foods = foods.filter(f => f._id !== req.params.id);
  save('foods.json', foods);
  res.json({ success: true });
});

// ── CART ROUTES ────────────────────────────────────────────────────────────
function populateCart(cart) {
  if (!cart) return null;
  const restaurant = restaurants.find(r => r._id === cart.restaurantId) || null;
  const items = (cart.items || []).map(item => {
    const food = foods.find(f => f._id === item.foodId);
    if (!food) return null;
    return { foodId: item.foodId, quantity: item.quantity, food };
  }).filter(Boolean);
  return { ...cart, restaurant, items };
}

app.get('/api/cart', protect, (req, res) => {
  const cart = carts.find(c => c.userId === req.user._id) || null;
  res.json({ success: true, cart: populateCart(cart) });
});

app.post('/api/cart/add', protect, (req, res) => {
  try {
    const { foodId, restaurantId, quantity = 1 } = req.body;
    let cartIdx = carts.findIndex(c => c.userId === req.user._id);
    if (cartIdx === -1) {
      carts.push({ _id: genId(), userId: req.user._id, restaurantId, items: [{ foodId, quantity }] });
      cartIdx = carts.length - 1;
    } else if (carts[cartIdx].restaurantId !== restaurantId) {
      carts[cartIdx] = { ...carts[cartIdx], restaurantId, items: [{ foodId, quantity }] };
    } else {
      const itemIdx = carts[cartIdx].items.findIndex(i => i.foodId === foodId);
      if (itemIdx !== -1) carts[cartIdx].items[itemIdx].quantity += quantity;
      else carts[cartIdx].items.push({ foodId, quantity });
    }
    save('carts.json', carts);
    res.json({ success: true, cart: populateCart(carts[cartIdx]) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.put('/api/cart/update', protect, (req, res) => {
  try {
    const { foodId, quantity } = req.body;
    const cartIdx = carts.findIndex(c => c.userId === req.user._id);
    if (cartIdx === -1) return res.status(404).json({ message: 'Cart not found' });
    const itemIdx = carts[cartIdx].items.findIndex(i => i.foodId === foodId);
    if (itemIdx !== -1) {
      if (quantity <= 0) carts[cartIdx].items.splice(itemIdx, 1);
      else carts[cartIdx].items[itemIdx].quantity = quantity;
    }
    if (carts[cartIdx].items.length === 0) {
      carts.splice(cartIdx, 1);
      save('carts.json', carts);
      return res.json({ success: true, cart: null });
    }
    save('carts.json', carts);
    res.json({ success: true, cart: populateCart(carts[cartIdx]) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.delete('/api/cart/remove', protect, (req, res) => {
  try {
    const { foodId } = req.body;
    const cartIdx = carts.findIndex(c => c.userId === req.user._id);
    if (cartIdx !== -1) {
      carts[cartIdx].items = carts[cartIdx].items.filter(i => i.foodId !== foodId);
      if (carts[cartIdx].items.length === 0) {
        carts.splice(cartIdx, 1);
        save('carts.json', carts);
        return res.json({ success: true, cart: null });
      }
      save('carts.json', carts);
    }
    const cart = carts.find(c => c.userId === req.user._id) || null;
    res.json({ success: true, cart: populateCart(cart) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.delete('/api/cart/clear', protect, (req, res) => {
  carts = carts.filter(c => c.userId !== req.user._id);
  save('carts.json', carts);
  res.json({ success: true });
});

// ── PAYMENT ROUTES ─────────────────────────────────────────────────────────
app.post('/api/payment/checkout', protect, (req, res) => {
  const sessionId = 'mock_sess_' + genId();
  res.json({ success: true, url: `http://localhost:5173/order-success?session=${sessionId}` });
});

// ── ORDER ROUTES ───────────────────────────────────────────────────────────
app.post('/api/orders', protect, (req, res) => {
  try {
    const cart = carts.find(c => c.userId === req.user._id);
    if (!cart || !cart.items.length) return res.status(400).json({ message: 'Cart is empty' });
    const restaurant = restaurants.find(r => r._id === cart.restaurantId);
    const orderItems = cart.items.map(item => {
      const food = foods.find(f => f._id === item.foodId);
      if (food) food.stock = Math.max(0, (food.stock || 10) - item.quantity);
      return { foodId: item.foodId, name: food?.name || 'Item', image: food?.image || '', price: food?.price || 0, quantity: item.quantity };
    });
    save('foods.json', foods);
    const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const delivery = subtotal >= 500 ? 0 : 40;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + delivery + tax;
    const order = {
      _id: genId(), userId: req.user._id,
      restaurantId: cart.restaurantId, restaurantName: restaurant?.name || 'Restaurant',
      items: orderItems, subtotal, delivery, tax, total,
      address: req.body.address || '123 Demo Street, Bangalore, 560001',
      status: 'Processing', paymentStatus: 'Paid',
      createdAt: new Date().toISOString()
    };
    orders.unshift(order);
    save('orders.json', orders);
    carts = carts.filter(c => c.userId !== req.user._id);
    save('carts.json', carts);
    res.status(201).json({ success: true, order });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

app.get('/api/orders', protect, (req, res) => {
  const userOrders = orders.filter(o => o.userId === req.user._id);
  res.json({ success: true, orders: userOrders });
});

app.get('/api/orders/all', protect, adminOnly, (req, res) => {
  res.json({ success: true, orders });
});

app.get('/api/orders/:id', protect, (req, res) => {
  const order = orders.find(o => o._id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.userId !== req.user._id && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  res.json({ success: true, order });
});

// ── COUPON ROUTES ──────────────────────────────────────────────────────────
app.get('/api/coupons', (req, res) => {
  res.json({ success: true, coupons });
});

app.post('/api/coupons/validate', protect, (req, res) => {
  try {
    const { code, amount } = req.body;
    const coupon = coupons.find(c => c.code.toUpperCase() === (code || '').toUpperCase());
    if (!coupon) return res.status(404).json({ message: 'Invalid coupon code' });
    if (amount < coupon.minAmount) {
      return res.json({ success: false, message: `Add ₹${coupon.minAmount - amount} more to use this coupon`, coupon });
    }
    const discountAmt = Math.min(Math.round(amount * coupon.discount / 100), coupon.maxDiscount);
    res.json({ success: true, coupon, discountAmt, finalAmount: amount - discountAmt });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// ── AI ROUTES ──────────────────────────────────────────────────────────────
app.post('/api/ai/describe', (req, res) => {
  const { name, category, spiceLevel } = req.body;
  const templates = [
    `A beautifully crafted ${name} made with premium ingredients, delivering authentic ${category} flavors that will delight your taste buds.`,
    `Our signature ${name} is a masterpiece — perfectly balanced ${spiceLevel || 'mild'} spices with fresh locally-sourced ingredients from our trusted suppliers.`,
    `Experience the bold, rich taste of ${name}. This ${category} specialty is prepared fresh daily using traditional recipes passed down through generations.`,
    `${name} — where quality meets tradition. Every bite is a journey through vibrant ${category} cuisine, crafted with care and expertise.`,
  ];
  const desc = templates[Math.floor(Math.random() * templates.length)];
  const tags = [category, spiceLevel || 'Mild', "Chef's Pick", "Popular"].filter(Boolean);
  setTimeout(() => res.json({ success: true, description: desc, tags }), 500);
});

// ── Start Server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅ BiteCraft API Server running on http://localhost:${PORT}`);
  console.log(`   Restaurants: ${restaurants.length} | Foods: ${foods.length} | Users: ${users.length}\n`);
});
