import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="nav-logo">
            <span className="material-symbols-outlined nav-logo-icon">local_fire_department</span>
            <span className="nav-logo-text">Bite<span>Craft</span></span>
          </div>
          <p>Premium food delivery platform with AI-powered restaurant insights. Fresh, fast, and flavourful.</p>
        </div>
        <div>
          <p className="footer-heading">Explore</p>
          <Link to="/" className="footer-link">All Restaurants</Link>
          <Link to="/cart" className="footer-link">My Cart</Link>
          <Link to="/orders" className="footer-link">My Orders</Link>
        </div>
        <div>
          <p className="footer-heading">Account</p>
          <Link to="/login" className="footer-link">Login</Link>
          <Link to="/register" className="footer-link">Register</Link>
          <Link to="/profile" className="footer-link">Profile</Link>
        </div>
        <div>
          <p className="footer-heading">Coupons</p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text2)', lineHeight: '2' }}>
            🎉 WELCOME50<br />
            💰 SAVE100<br />
            🍽️ FEAST20
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2025 BiteCraft. All rights reserved.</span>
        <span>Built with ❤️ for internship demo</span>
      </div>
    </footer>
  )
}
