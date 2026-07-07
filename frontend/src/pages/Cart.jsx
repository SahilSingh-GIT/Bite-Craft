import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCart, updateCartItem, removeFromCart, validateCoupon, clearCoupon } from '../store/cartSlice'
import { placeOrder } from '../store/orderSlice'

export default function Cart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated } = useSelector(s => s.auth)
  const { cart, loading, coupon, couponError, couponLoading } = useSelector(s => s.cart)
  const { loading: orderLoading } = useSelector(s => s.orders)
  const [couponCode, setCouponCode] = useState('')
  const [address, setAddress] = useState('')
  const [showAddressModal, setShowAddressModal] = useState(false)

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCart())
  }, [isAuthenticated])

  const items = cart?.items || []
  const subtotal = items.reduce((s, i) => s + (i.food?.price || 0) * i.quantity, 0)
  const delivery = subtotal >= 500 ? 0 : subtotal > 0 ? 40 : 0
  const tax = Math.round(subtotal * 0.05)
  const discountAmt = coupon?.discountAmt || 0
  const total = subtotal + delivery + tax - discountAmt

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return
    dispatch(validateCoupon({ code: couponCode.trim(), amount: subtotal }))
  }

  const handleCheckout = () => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!address.trim()) { setShowAddressModal(true); return }
    handlePlaceOrder()
  }

  const handlePlaceOrder = async () => {
    const result = await dispatch(placeOrder(address))
    if (placeOrder.fulfilled.match(result)) {
      navigate('/order-success?id=' + result.payload._id)
    }
  }

  if (!isAuthenticated) return (
    <div className="page">
      <div className="empty">
        <div className="empty-icon">🔐</div>
        <div className="empty-title">Login Required</div>
        <div className="empty-sub">Please login to view your cart</div>
        <Link to="/login" className="btn btn-primary">Login</Link>
      </div>
    </div>
  )

  if (loading) return <div className="page"><div className="loader-wrap"><div className="spinner" /></div></div>

  if (!cart || items.length === 0) return (
    <div className="page">
      <div className="empty">
        <div className="empty-icon">🛒</div>
        <div className="empty-title">Your cart is empty</div>
        <div className="empty-sub">Explore our restaurants and add some delicious food!</div>
        <Link to="/" className="btn btn-primary">Explore Restaurants</Link>
      </div>
    </div>
  )

  return (
    <div className="page">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Your Cart</h1>
      {cart?.restaurant && (
        <p style={{ color: 'var(--text2)', marginBottom: 28 }}>
          Ordering from <strong style={{ color: 'var(--accent)' }}>{cart.restaurant.name}</strong>
        </p>
      )}
      <div className="cart-page">
        {/* Cart Items */}
        <div className="card" style={{ padding: 0 }}>
          {items.map(item => (
            <div key={item.foodId} className="cart-item">
              <img className="cart-item-img" src={item.food?.image} alt={item.food?.name}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200' }} />
              <div className="cart-item-info">
                <div className="cart-item-name">{item.food?.name}</div>
                <div className="cart-item-price">₹{item.food?.price} per item</div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => dispatch(updateCartItem({ foodId: item.foodId, quantity: item.quantity - 1 }))}>−</button>
                  <span className="qty-num">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => dispatch(updateCartItem({ foodId: item.foodId, quantity: item.quantity + 1 }))}>+</button>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="cart-item-total">₹{(item.food?.price || 0) * item.quantity}</div>
                <button className="cart-remove" style={{ marginTop: 12 }} onClick={() => dispatch(removeFromCart(item.foodId))}>
                  <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="order-summary">
          <div className="summary-title">Order Summary</div>
          <div className="summary-row"><span className="label">Subtotal ({items.length} items)</span><span>₹{subtotal}</span></div>
          <div className="summary-row"><span className="label">Delivery</span><span className={delivery === 0 ? 'free' : ''}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span></div>
          {delivery === 0 && subtotal > 0 && <p style={{ fontSize: '0.75rem', color: 'var(--success)', marginBottom: 8 }}>🎉 Free delivery on orders above ₹500!</p>}
          <div className="summary-row"><span className="label">Taxes (5%)</span><span>₹{tax}</span></div>
          {discountAmt > 0 && <div className="summary-row discount"><span className="label">Coupon ({coupon.coupon?.code})</span><span className="value">−₹{discountAmt}</span></div>}
          <div className="summary-row total"><span>Total</span><span style={{ color: 'var(--accent)', fontSize: '1.25rem' }}>₹{total}</span></div>
          <hr className="divider" />

          {/* Coupon */}
          {!coupon ? (
            <>
              <div className="coupon-input">
                <input placeholder="Enter coupon code" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
                <button className="btn btn-outline btn-sm" onClick={handleApplyCoupon} disabled={couponLoading}>
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
              {couponError && <div className="coupon-error">⚠️ {couponError}</div>}
              <p style={{ fontSize: '0.75rem', color: 'var(--text3)', marginBottom: 16 }}>Try: WELCOME50, SAVE100, FEAST20</p>
            </>
          ) : (
            <>
              <div className="coupon-success">✅ Coupon applied! Saved ₹{discountAmt}</div>
              <button className="btn btn-ghost btn-sm btn-block" style={{ marginBottom: 16 }} onClick={() => { dispatch(clearCoupon()); setCouponCode('') }}>Remove Coupon</button>
            </>
          )}

          {/* Delivery Address */}
          <div className="form-group">
            <label className="form-label">Delivery Address</label>
            <textarea className="form-input" rows={2} placeholder="Enter delivery address..."
              value={address} onChange={e => setAddress(e.target.value)} style={{ resize: 'none' }} />
          </div>

          <button className="btn btn-primary btn-block btn-lg" onClick={handleCheckout} disabled={orderLoading}>
            {orderLoading ? '⏳ Placing Order...' : '🎉 Place Order'}
          </button>
        </div>
      </div>
    </div>
  )
}
