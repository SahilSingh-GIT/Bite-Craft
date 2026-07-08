import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { fetchMyOrders } from '../store/orderSlice'

export default function MyOrders() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated } = useSelector(s => s.auth)
  const { list, loading } = useSelector(s => s.orders)

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchMyOrders())
  }, [isAuthenticated, dispatch])

  if (!isAuthenticated) return (
    <div className="page">
      <div className="empty">
        <div className="empty-icon">🔐</div>
        <div className="empty-title">Login Required</div>
        <div className="empty-sub">Please login to view your orders</div>
        <Link to="/login" className="btn btn-primary">Login</Link>
      </div>
    </div>
  )

  if (loading && list.length === 0) return <div className="page"><div className="loader-wrap"><div className="spinner" /></div></div>

  if (list.length === 0) return (
    <div className="page">
      <div className="empty">
        <div className="empty-icon">🧾</div>
        <div className="empty-title">No orders yet</div>
        <div className="empty-sub">Looks like you haven't placed any orders.</div>
        <Link to="/" className="btn btn-primary">Order Now</Link>
      </div>
    </div>
  )

  return (
    <div className="page">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 24 }}>My Orders</h1>
      
      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Restaurant</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {list.map(order => (
              <tr key={order._id}>
                <td style={{ fontFamily: 'monospace', color: 'var(--text2)' }}>#{order._id.substring(0, 8)}...</td>
                <td className="fw-700">{order.restaurantName}</td>
                <td className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="text-accent fw-700">₹{order.total}</td>
                <td>
                  <span className={`status-badge status-${order.status.replace(/ /g, '.')}`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
