import React, { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchOrderById } from '../store/orderSlice'

export default function OrderDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { current: order, loading } = useSelector(s => s.orders)

  useEffect(() => {
    dispatch(fetchOrderById(id))
  }, [id, dispatch])

  if (loading || !order) return <div className="page"><div className="loader-wrap"><div className="spinner" /></div></div>

  return (
    <div className="page" style={{ maxWidth: 800 }}>
      <div className="flex justify-between items-center mb-24">
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Order Reference</h1>
        <span style={{ fontFamily: 'monospace', background: 'var(--bg3)', padding: '6px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: '0.9rem' }}>#{order._id}</span>
      </div>

      <div className="card mb-24" style={{ background: 'var(--bg3)' }}>
        <h3 className="flex items-center gap-8 mb-16 text-accent" style={{ fontSize: '1.1rem' }}>
          <span className="material-symbols-outlined">local_shipping</span> Delivery Information
        </h3>
        <p className="mb-8"><strong className="text-muted">Restaurant:</strong> {order.restaurantName}</p>
        <p className="mb-8"><strong className="text-muted">Address:</strong> {order.address}</p>
        <p><strong className="text-muted">Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="card-sm" style={{ background: 'var(--bg3)', border: '1px solid var(--border)' }}>
          <div className="text-muted text-sm mb-4">Total Amount</div>
          <div className="text-accent fw-800" style={{ fontSize: '1.2rem' }}>₹{order.total}</div>
        </div>
        <div className="card-sm" style={{ background: 'var(--bg3)', border: '1px solid var(--border)' }}>
          <div className="text-muted text-sm mb-4">Payment Status</div>
          <div className="fw-700" style={{ color: order.paymentStatus === 'Paid' ? 'var(--success)' : 'var(--warning)' }}>{order.paymentStatus}</div>
        </div>
        <div className="card-sm" style={{ background: 'var(--bg3)', border: '1px solid var(--border)' }}>
          <div className="text-muted text-sm mb-4">Order Status</div>
          <span className={`status-badge mt-8 status-${order.status.replace(/ /g, '.')}`}>{order.status}</span>
        </div>
      </div>

      <h3 className="flex items-center gap-8 mb-16 text-accent mt-32" style={{ fontSize: '1.1rem' }}>
        <span className="material-symbols-outlined">restaurant</span> Order Items
      </h3>
      
      <div className="card" style={{ padding: 0 }}>
        {order.items.map(item => (
          <div key={item.foodId} className="flex justify-between items-center p-16" style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center gap-16">
              <img src={item.image} alt={item.name} style={{ width: 60, height: 60, borderRadius: 'var(--radius)', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150' }} />
              <div>
                <div className="fw-700">{item.name}</div>
                <div className="text-sm text-muted">₹{item.price} × {item.quantity}</div>
              </div>
            </div>
            <div className="fw-800 text-accent">₹{item.price * item.quantity}</div>
          </div>
        ))}
        <div className="p-24" style={{ background: 'var(--bg3)' }}>
          <div className="flex justify-between mb-8 text-sm"><span className="text-muted">Subtotal</span><span>₹{order.subtotal}</span></div>
          <div className="flex justify-between mb-8 text-sm"><span className="text-muted">Delivery</span><span>₹{order.delivery}</span></div>
          <div className="flex justify-between mb-16 text-sm"><span className="text-muted">Tax</span><span>₹{order.tax}</span></div>
          <hr className="divider" style={{ margin: '8px 0 16px' }} />
          <div className="flex justify-between fw-800" style={{ fontSize: '1.2rem' }}><span>Total</span><span className="text-accent">₹{order.total}</span></div>
        </div>
      </div>
      
      <div className="mt-32 text-center">
        <Link to="/orders" className="btn btn-outline">Back to My Orders</Link>
      </div>
    </div>
  )
}
