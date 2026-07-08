import React from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function OrderSuccess() {
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const orderId = searchParams.get('id')

  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">
          <span className="material-symbols-outlined" style={{ fontSize: '3rem' }}>check</span>
        </div>
        <h1 className="success-title">Order Placed Successfully!</h1>
        <p className="success-sub">
          Your delicious food is being prepared and will be delivered to you shortly.
        </p>
        
        {orderId && (
          <div>
            <div className="text-muted text-sm mb-8">Order Reference Number</div>
            <div className="order-id">#{orderId}</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 32 }}>
          <Link to="/orders" className="btn btn-primary">
            View My Orders
          </Link>
          <Link to="/" className="btn btn-outline">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
