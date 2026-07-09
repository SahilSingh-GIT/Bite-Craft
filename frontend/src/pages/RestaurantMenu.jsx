import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchRestaurantById, fetchFoods, addFood, deleteFood, submitReview } from '../store/restaurantSlice'
import { addToCart } from '../store/cartSlice'

function VegDot({ isVeg }) {
  return isVeg ? (
    <div className="veg-dot"><div className="veg-dot-inner" /></div>
  ) : (
    <div className="nonveg-dot"><div className="nonveg-dot-inner" /></div>
  )
}

function Toast({ msg, type, onClose }) {
  useEffect(() => { 
    if (type !== 'info') {
      const t = setTimeout(onClose, 3000); 
      return () => clearTimeout(t)
    }
  }, [type, onClose])
  
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999 }}>
      <div className={`toast toast-${type}`} style={type === 'info' ? { maxWidth: 450, padding: '16px 20px', alignItems: 'flex-start' } : {}}>
        <span className="material-symbols-outlined" style={{ fontSize: type === 'info' ? '1.4rem' : '1.1rem', marginTop: type === 'info' ? 2 : 0, color: type === 'info' ? 'var(--accent)' : '' }}>
          {type === 'success' ? 'check_circle' : type === 'info' ? 'auto_awesome' : 'error'}
        </span>
        <div style={{ flex: 1, lineHeight: 1.5, fontSize: type === 'info' ? '0.95rem' : '0.88rem' }}>
          {type === 'info' && <div style={{ fontWeight: 800, marginBottom: 6, color: 'var(--text)' }}>AI Description</div>}
          {msg}
        </div>
        {type === 'info' && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', marginLeft: 12, display: 'flex', alignItems: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>close</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default function RestaurantMenu() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { current: restaurant, currentLoading, foods, foodsLoading } = useSelector(s => s.restaurants)
  const { user, isAuthenticated } = useSelector(s => s.auth)
  const { cart } = useSelector(s => s.cart)
  const isAdmin = isAuthenticated && user?.role === 'admin'
  const [activeCategory, setActiveCategory] = useState('All')
  const [toast, setToast] = useState(null)
  const [showAddFood, setShowAddFood] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [newFood, setNewFood] = useState({ name: '', price: '', category: '', spiceLevel: 'Mild', isVeg: true, image: '', description: '', stock: 20 })
  const [review, setReview] = useState({ rating: 5, comment: '' })
  const [aiLoading, setAiLoading] = useState({})
  const [aiDescriptions, setAiDescriptions] = useState({})

  useEffect(() => {
    dispatch(fetchRestaurantById(id))
    dispatch(fetchFoods(id))
  }, [id])

  const categories = ['All', ...new Set((foods || []).map(f => f.category))]

  const filteredFoods = activeCategory === 'All' ? (foods || []) : (foods || []).filter(f => f.category === activeCategory)

  const getCartQty = (foodId) => {
    const item = cart?.items?.find(i => i.foodId === foodId)
    return item?.quantity || 0
  }

  const handleAddToCart = async (food) => {
    if (!isAuthenticated) { navigate('/login'); return }
    const result = await dispatch(addToCart({ foodId: food._id, restaurantId: id, quantity: 1 }))
    if (addToCart.fulfilled.match(result)) setToast({ msg: `${food.name} added to cart!`, type: 'success' })
    else setToast({ msg: result.payload || 'Failed to add', type: 'error' })
  }

  const handleUpdateQty = (foodId, qty) => {
    import('../store/cartSlice').then(({ updateCartItem, removeFromCart }) => {
      if (qty <= 0) dispatch(removeFromCart(foodId))
      else dispatch(updateCartItem({ foodId, quantity: qty }))
    })
  }

  const handleDeleteFood = async (foodId) => {
    if (!window.confirm('Delete this food item?')) return
    dispatch(deleteFood(foodId))
  }

  const handleAddFood = async (e) => {
    e.preventDefault()
    await dispatch(addFood({ ...newFood, restaurantId: id, price: Number(newFood.price), stock: Number(newFood.stock) }))
    setShowAddFood(false)
    setNewFood({ name: '', price: '', category: '', spiceLevel: 'Mild', isVeg: true, image: '', description: '', stock: 20 })
    setToast({ msg: 'Food item added!', type: 'success' })
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { navigate('/login'); return }
    await dispatch(submitReview({ restaurantId: id, ...review }))
    setShowReview(false)
    setReview({ rating: 5, comment: '' })
    setToast({ msg: 'Review submitted!', type: 'success' })
  }

  const handleAIDescribe = async (food) => {
    setAiLoading(p => ({ ...p, [food._id]: true }))
    try {
      const res = await fetch('/api/ai/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: food.name, category: food.category, spiceLevel: food.spiceLevel })
      })
      const data = await res.json()
      setAiDescriptions(p => ({ ...p, [food._id]: data.description }))
    } catch {}
    setAiLoading(p => ({ ...p, [food._id]: false }))
  }

  if (currentLoading) return (
    <div className="page"><div className="loader-wrap"><div className="spinner" /></div></div>
  )
  if (!restaurant) return (
    <div className="page"><div className="empty"><div className="empty-title">Restaurant not found</div></div></div>
  )

  return (
    <div className="page">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Restaurant Header */}
      <div className="restaurant-header">
        <img className="restaurant-header-img" src={restaurant.image} alt={restaurant.name}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800' }} />
        <div className="restaurant-header-overlay" />
        <div className="restaurant-header-info">
          <h1 className="restaurant-header-name">{restaurant.name}</h1>
          <div className="restaurant-header-meta">
            <div className="restaurant-meta-badge">🍽️ {restaurant.cuisine}</div>
            <div className="restaurant-meta-badge">⭐ {restaurant.rating?.toFixed(1)} ({restaurant.numReviews} reviews)</div>
            <div className="restaurant-meta-badge">🕐 {restaurant.deliveryTime} min</div>
            <div className="restaurant-meta-badge">📍 {restaurant.address}</div>
            {restaurant.isVeg && <div className="restaurant-meta-badge" style={{ color: 'var(--success)' }}>🌱 Pure Veg</div>}
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setShowReview(true)}>
              <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>rate_review</span> Write Review
            </button>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddFood(true)}>
                <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>add</span> Add Food
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {categories.map(c => (
          <button key={c} className={`cat-tab ${activeCategory === c ? 'active' : ''}`} onClick={() => setActiveCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {/* Food Items */}
      {foodsLoading ? (
        <div className="loader-wrap"><div className="spinner" /></div>
      ) : filteredFoods.length === 0 ? (
        <div className="empty"><div className="empty-icon">🍽️</div><div className="empty-title">No items in this category</div></div>
      ) : (
        <div className="grid">
          {filteredFoods.map(food => {
            const qty = getCartQty(food._id)
            return (
              <div key={food._id} className="food-card">
                <div className="food-card-img-wrap">
                  <img className="food-card-img" src={food.image} alt={food.name} loading="lazy"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }} />
                  <div className="food-card-veg"><VegDot isVeg={food.isVeg} /></div>
                  {food.spiceLevel !== 'None' && <div className="food-card-spice">🌶️ {food.spiceLevel}</div>}
                </div>
                <div className="food-card-body">
                  <div className="food-card-name">{food.name}</div>
                  <div className="food-card-desc">{food.description}</div>
                  <div className="food-card-footer">
                    <div className="food-price">₹{food.price} <span>/ serving</span></div>
                    {food.stock === 0 ? (
                      <button className="add-btn" disabled>Out of Stock</button>
                    ) : qty > 0 ? (
                      <div className="qty-control">
                        <button className="qty-btn" onClick={() => handleUpdateQty(food._id, qty - 1)}>−</button>
                        <span className="qty-num">{qty}</span>
                        <button className="qty-btn" onClick={() => handleUpdateQty(food._id, qty + 1)}>+</button>
                      </div>
                    ) : (
                      !isAdmin && (
                        <button className="add-btn" onClick={() => handleAddToCart(food)}>Add +</button>
                      )
                    )}
                  </div>
                  {aiDescriptions[food._id] ? (
                    <div style={{ marginTop: 12, padding: 12, background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,107,53,0.3)', fontSize: '0.85rem', color: 'var(--text)', position: 'relative' }}>
                      <div style={{ fontWeight: 800, color: 'var(--accent)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>auto_awesome</span> AI Description
                        <button onClick={() => setAiDescriptions(p => { const newD = {...p}; delete newD[food._id]; return newD })} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>close</span>
                        </button>
                      </div>
                      <div style={{ lineHeight: 1.5, color: 'var(--text2)' }}>{aiDescriptions[food._id]}</div>
                    </div>
                  ) : (
                    <button onClick={() => handleAIDescribe(food)}
                      style={{ marginTop: 12, background: 'var(--accent-bg)', border: '1px solid rgba(255,107,53,0.2)', color: 'var(--accent)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', transition: 'all 0.2s' }}>
                      {aiLoading[food._id] ? '⏳ Generating...' : <><span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>auto_awesome</span> Generate AI Description</>}
                    </button>
                  )}
                  {isAdmin && (
                    <button onClick={() => handleDeleteFood(food._id)}
                      style={{ marginTop: 6, background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)', padding: '5px 12px', borderRadius: '50px', fontSize: '0.75rem', cursor: 'pointer' }}>
                      🗑️ Delete
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Reviews */}
      {restaurant.reviews?.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 }}>Customer Reviews ({restaurant.numReviews})</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
            {restaurant.reviews.slice(0, 6).map(r => (
              <div key={r._id} className="review-card">
                <div className="review-header">
                  <div className="review-name">{r.name}</div>
                  <div className="review-date">{new Date(r.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="review-stars">{'⭐'.repeat(r.rating)}</div>
                <div className="review-text">{r.comment}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Food Modal */}
      {showAddFood && (
        <div className="modal-overlay" onClick={() => setShowAddFood(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add Food Item</div>
              <button className="modal-close" onClick={() => setShowAddFood(false)}>✕</button>
            </div>
            <form onSubmit={handleAddFood}>
              {[
                { key: 'name', label: 'Item Name' }, { key: 'price', label: 'Price (₹)', type: 'number' },
                { key: 'category', label: 'Category' }, { key: 'image', label: 'Image URL' },
                { key: 'description', label: 'Description' }, { key: 'stock', label: 'Stock', type: 'number' },
              ].map(f => (
                <div className="form-group" key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <input className="form-input" type={f.type || 'text'} value={newFood[f.key]}
                    onChange={e => setNewFood(p => ({ ...p, [f.key]: e.target.value }))} required />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Spice Level</label>
                <select className="form-input" value={newFood.spiceLevel} onChange={e => setNewFood(p => ({ ...p, spiceLevel: e.target.value }))}>
                  {['None', 'Mild', 'Medium', 'Hot', 'Extra Hot'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                <input type="checkbox" id="fv" checked={newFood.isVeg} onChange={e => setNewFood(p => ({ ...p, isVeg: e.target.checked }))} />
                <label htmlFor="fv" className="form-label" style={{ margin: 0 }}>Vegetarian</label>
              </div>
              <button type="submit" className="btn btn-primary btn-block">Add Food Item</button>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReview && (
        <div className="modal-overlay" onClick={() => setShowReview(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Write a Review</div>
              <button className="modal-close" onClick={() => setShowReview(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitReview}>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <div className="stars">
                  {[1, 2, 3, 4, 5].map(s => (
                    <span key={s} className={`star ${s <= review.rating ? 'active' : ''}`} onClick={() => setReview(p => ({ ...p, rating: s }))}>★</span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Comment</label>
                <textarea className="form-input" rows={4} style={{ resize: 'vertical' }}
                  value={review.comment} onChange={e => setReview(p => ({ ...p, comment: e.target.value }))} placeholder="Share your experience..." />
              </div>
              <button type="submit" className="btn btn-primary btn-block">Submit Review</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
