import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../store/authSlice'
import { clearCartState } from '../store/cartSlice'

export default function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { user, isAuthenticated, loading } = useSelector(s => s.auth)
  const { cart } = useSelector(s => s.cart)
  const cartCount = cart?.items?.length || 0

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/search/${encodeURIComponent(search.trim())}`)
    else navigate('/')
  }

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCartState())
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <span className="material-symbols-outlined nav-logo-icon">local_fire_department</span>
        <span className="nav-logo-text">Bite<span>Craft</span></span>
      </Link>

      <div className="nav-search">
        <form onSubmit={handleSearch}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search restaurants, cuisines..."
          />
          <button type="submit">
            <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>search</span>
          </button>
        </form>
      </div>

      <div className="nav-actions">
        <Link to="/cart" className="nav-btn nav-cart">
          <span className="material-symbols-outlined">shopping_bag</span>
          <span>Cart</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>

        {loading && !isAuthenticated ? null : isAuthenticated && user ? (
          <div className="user-dropdown">
            <div className="nav-user">
              <img src={user.avatar} alt={user.name} className="nav-avatar" />
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
              <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: 'var(--text2)' }}>expand_more</span>
            </div>
            <div className="user-dropdown-menu">
              <Link to="/profile" className="dropdown-item">
                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>person</span> Profile
              </Link>
              <Link to="/orders" className="dropdown-item">
                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>receipt_long</span> My Orders
              </Link>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />
              <div onClick={handleLogout} className="dropdown-item danger">
                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>logout</span> Logout
              </div>
            </div>
          </div>
        ) : (
          <>
            <Link to="/login" className="nav-btn">Login</Link>
            <Link to="/register" className="nav-btn nav-btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
