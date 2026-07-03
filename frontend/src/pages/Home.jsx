import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRestaurants, createRestaurant, deleteRestaurant } from '../store/restaurantSlice'
import { setFilters } from '../store/restaurantSlice'

function Loader() {
  return (
    <div className="loader-wrap">
      <div className="spinner" />
    </div>
  )
}

function RestaurantCard({ restaurant, isAdmin, onDelete }) {
  const navigate = useNavigate()
  const stars = Math.round(restaurant.rating)
  return (
    <div className="restaurant-card" onClick={() => navigate(`/restaurant/${restaurant._id}`)}>
      {restaurant.isVeg && <span className="veg-badge">🌱 Pure Veg</span>}
      {isAdmin && (
        <button className="admin-delete-btn" onClick={e => { e.stopPropagation(); onDelete(restaurant._id) }}>
          <span className="material-symbols-outlined" style={{ fontSize: '0.95rem' }}>delete</span>
        </button>
      )}
      <div style={{ overflow: 'hidden' }}>
        <img className="restaurant-card-img" src={restaurant.image} alt={restaurant.name} loading="lazy"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800' }} />
      </div>
      <div className="restaurant-card-body">
        <div className="restaurant-card-header">
          <div>
            <div className="restaurant-card-name">{restaurant.name}</div>
            <div className="restaurant-card-cuisine">{restaurant.cuisine}</div>
          </div>
          <div className="restaurant-card-rating">
            ⭐ {restaurant.rating?.toFixed(1)}
          </div>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text2)', margin: '6px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
          <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>location_on</span>
          {restaurant.address}
        </p>
        <div className="restaurant-card-footer">
          <div className="restaurant-card-info">
            <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>schedule</span>
            {restaurant.deliveryTime} min
          </div>
          <div className="restaurant-card-info">
            <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>chat_bubble</span>
            {restaurant.numReviews} reviews
          </div>
          <div className="restaurant-card-info" style={{ color: restaurant.minOrder <= 150 ? 'var(--success)' : 'var(--text2)' }}>
            Min ₹{restaurant.minOrder}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const dispatch = useDispatch()
  const { keyword } = useParams()
  const { list, count, loading, filters } = useSelector(s => s.restaurants)
  const { user, isAuthenticated } = useSelector(s => s.auth)
  const isAdmin = isAuthenticated && user?.role === 'admin'
  const [heroSearch, setHeroSearch] = useState(keyword || '')
  const navigate = useNavigate()
  const [showAddModal, setShowAddModal] = useState(false)
  const [newRest, setNewRest] = useState({ name: '', cuisine: '', address: '', isVeg: false, deliveryTime: '30-45', minOrder: 200, image: '' })

  useEffect(() => {
    dispatch(fetchRestaurants({ keyword: keyword || '', isVeg: filters.isVeg, sort: filters.sort }))
  }, [keyword, filters.isVeg, filters.sort])

  const handleHeroSearch = (e) => {
    e.preventDefault()
    if (heroSearch.trim()) navigate(`/search/${encodeURIComponent(heroSearch.trim())}`)
    else navigate('/')
  }

  const handleDelete = (id) => {
    if (!window.confirm('Delete this restaurant?')) return
    dispatch(deleteRestaurant(id))
  }

  const handleAddRestaurant = async (e) => {
    e.preventDefault()
    await dispatch(createRestaurant(newRest))
    setShowAddModal(false)
    setNewRest({ name: '', cuisine: '', address: '', isVeg: false, deliveryTime: '30-45', minOrder: 200, image: '' })
  }

  return (
    <>
      {/* Hero */}
      <div className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>auto_awesome</span>
            AI-Powered Food Discovery
          </div>
          <h1 className="hero-title">
            Order Delicious Food<br /><span>Delivered Fast</span>
          </h1>
          <p className="hero-sub">Discover top restaurants, explore menus with AI descriptions, and get food delivered to your door.</p>
          <form className="hero-search" onSubmit={handleHeroSearch}>
            <input
              placeholder="Search for restaurants, cuisines..."
              value={heroSearch}
              onChange={e => setHeroSearch(e.target.value)}
            />
            <button type="submit">
              <span className="material-symbols-outlined" style={{ marginRight: 6, fontSize: '1.1rem' }}>search</span>
              Search
            </button>
          </form>
          <div className="hero-stats">
            <div className="hero-stat"><span className="hero-stat-num">15+</span><span className="hero-stat-label">Restaurants</span></div>
            <div className="hero-stat"><span className="hero-stat-num">65+</span><span className="hero-stat-label">Menu Items</span></div>
            <div className="hero-stat"><span className="hero-stat-num">3</span><span className="hero-stat-label">Coupons</span></div>
            <div className="hero-stat"><span className="hero-stat-num">30 min</span><span className="hero-stat-label">Avg Delivery</span></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="page">
        {/* Filters */}
        <div className="filters">
          <span className="filter-label">Filter:</span>
          <button
            className={`filter-btn veg ${filters.isVeg ? 'active' : ''}`}
            onClick={() => dispatch(setFilters({ isVeg: !filters.isVeg }))}
          >
            🌱 Pure Veg
          </button>
          <span className="filter-label" style={{ marginLeft: 8 }}>Sort:</span>
          <button
            className={`filter-btn ${filters.sort === 'rating' ? 'active' : ''}`}
            onClick={() => dispatch(setFilters({ sort: filters.sort === 'rating' ? '' : 'rating' }))}
          >
            ⭐ Top Rated
          </button>
          <button
            className={`filter-btn ${filters.sort === 'reviews' ? 'active' : ''}`}
            onClick={() => dispatch(setFilters({ sort: filters.sort === 'reviews' ? '' : 'reviews' }))}
          >
            💬 Most Reviewed
          </button>
          {keyword && (
            <button className="filter-btn active" onClick={() => navigate('/')}>
              ✕ Clear: "{keyword}"
            </button>
          )}
        </div>

        {/* Section Header */}
        <div className="section-header mt-24">
          <h2 className="section-title">
            {keyword ? `Results for "${keyword}"` : 'All Restaurants'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="section-count">{count} found</span>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>add</span> Add Restaurant
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid mt-16">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton skel-card" />)}
          </div>
        ) : list.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🍽️</div>
            <div className="empty-title">No restaurants found</div>
            <div className="empty-sub">Try a different search or remove filters</div>
            <button className="btn btn-outline" onClick={() => navigate('/')}>Clear Search</button>
          </div>
        ) : (
          <div className="grid mt-16">
            {list.map(r => (
              <RestaurantCard key={r._id} restaurant={r} isAdmin={isAdmin} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Add Restaurant Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add New Restaurant</div>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddRestaurant}>
              {[
                { key: 'name', label: 'Restaurant Name', placeholder: 'e.g. Bella Italia' },
                { key: 'cuisine', label: 'Cuisine Type', placeholder: 'e.g. Italian, Indian...' },
                { key: 'address', label: 'Address', placeholder: 'Full address...' },
                { key: 'image', label: 'Image URL', placeholder: 'https://images.unsplash.com/...' },
                { key: 'deliveryTime', label: 'Delivery Time', placeholder: '30-45' },
                { key: 'minOrder', label: 'Min Order (₹)', placeholder: '200', type: 'number' },
              ].map(f => (
                <div className="form-group" key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <input className="form-input" placeholder={f.placeholder} type={f.type || 'text'}
                    value={newRest[f.key]} onChange={e => setNewRest(p => ({ ...p, [f.key]: e.target.value }))} required />
                </div>
              ))}
              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input type="checkbox" id="isVeg" checked={newRest.isVeg}
                  onChange={e => setNewRest(p => ({ ...p, isVeg: e.target.checked }))} />
                <label htmlFor="isVeg" className="form-label" style={{ margin: 0 }}>Pure Veg Restaurant</label>
              </div>
              <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 8 }}>
                Create Restaurant
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
