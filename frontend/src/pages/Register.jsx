import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register, clearError } from '../store/authSlice'

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error, isAuthenticated } = useSelector(s => s.auth)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })

  useEffect(() => { if (isAuthenticated) navigate('/') }, [isAuthenticated])
  useEffect(() => () => { dispatch(clearError()) }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch(register(form))
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-logo">
          <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--accent)' }}>local_fire_department</span>
          <span className="nav-logo-text">Bite<span>Craft</span></span>
        </div>
        <h1 className="form-title">Create Account</h1>
        <p className="form-sub">Join BiteCraft and start ordering</p>
        {error && <div className="form-error">⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          {[
            { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
            { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@example.com' },
            { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
            { key: 'phone', label: 'Phone (Optional)', type: 'tel', placeholder: '9876543210', required: false },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type={f.type} placeholder={f.placeholder}
                value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                required={f.required !== false} />
            </div>
          ))}
          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 8 }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <div className="form-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
