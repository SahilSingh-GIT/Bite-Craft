import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { updateProfile, clearError } from '../store/authSlice'

export default function Profile() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, isAuthenticated, loading, error } = useSelector(s => s.auth)
  const [isEditing, setIsEditing] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '' })

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else if (user) setForm({ name: user.name || '', phone: user.phone || '' })
  }, [isAuthenticated, user, navigate])

  useEffect(() => () => { dispatch(clearError()) }, [dispatch])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await dispatch(updateProfile(form))
    if (updateProfile.fulfilled.match(result)) setIsEditing(false)
  }

  if (!user) return <div className="page"><div className="loader-wrap"><div className="spinner" /></div></div>

  return (
    <div className="page">
      <div className="profile-header">
        <img src={user.avatar} alt={user.name} className="profile-avatar" />
        <div>
          <h1 className="profile-name">{user.name}</h1>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
            <span className="profile-role">👑 {user.role}</span>
            <span style={{ color: 'var(--text2)', fontSize: '0.9rem' }}>Member since {new Date(user.createdAt).getFullYear()}</span>
          </div>
          {!isEditing && (
            <button className="btn btn-outline btn-sm" onClick={() => setIsEditing(true)}>
              <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>edit</span> Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="grid">
        <div className="profile-section">
          <h2 className="profile-section-title">Personal Information</h2>
          {error && <div className="form-error">⚠️ {error}</div>}
          
          {isEditing ? (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => { setIsEditing(false); setForm({ name: user.name || '', phone: user.phone || '' }) }}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <span className="text-muted text-sm d-block mb-8">Email Address</span>
                <div style={{ fontSize: '1.05rem' }}>{user.email}</div>
              </div>
              <div>
                <span className="text-muted text-sm d-block mb-8">Phone Number</span>
                <div style={{ fontSize: '1.05rem' }}>{user.phone || 'Not provided'}</div>
              </div>
            </div>
          )}
        </div>

        <div className="profile-section">
          <h2 className="profile-section-title">Account Security</h2>
          <p className="text-muted text-sm mb-16">Password change is disabled in this demo environment.</p>
          <button className="btn btn-outline" disabled style={{ opacity: 0.5 }}>Change Password</button>
        </div>
      </div>
    </div>
  )
}
