import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, clearError } from '../store/authSlice'

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error, isAuthenticated } = useSelector(s => s.auth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => { if (isAuthenticated) navigate('/') }, [isAuthenticated])
  useEffect(() => () => { dispatch(clearError()) }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch(login({ email, password }))
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-logo">
          <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--accent)' }}>local_fire_department</span>
          <span className="nav-logo-text">Bite<span>Craft</span></span>
        </div>
        <h1 className="form-title">Welcome Back</h1>
        <p className="form-sub">Sign in to continue ordering</p>
        {error && <div className="form-error">⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="user@bitecraft.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 8 }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 16px', marginTop: 20, fontSize: '0.82rem' }}>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}><strong style={{ color: 'var(--text)' }}>Demo Credentials:</strong></p>
          <p style={{ color: 'var(--success)', cursor: 'pointer' }} onClick={() => { setEmail('user@bitecraft.com'); setPassword('user123') }}>
            👤 User: user@bitecraft.com / user123
          </p>
          <p style={{ color: 'var(--accent)', cursor: 'pointer', marginTop: 4 }} onClick={() => { setEmail('admin@bitecraft.com'); setPassword('admin123') }}>
            👑 Admin: admin@bitecraft.com / admin123
          </p>
          <p style={{ color: 'var(--text3)', fontSize: '0.75rem', marginTop: 8 }}>Click to auto-fill</p>
        </div>
        <div className="form-footer">
          New to BiteCraft? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  )
}
