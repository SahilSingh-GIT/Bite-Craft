import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api'

export const loadUser = createAsyncThunk('auth/loadUser', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/api/auth/me')
    return data.user
  } catch {
    return rejectWithValue(null)
  }
})

export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/login', { email, password })
    if (data.token) localStorage.setItem('bc_token', data.token)
    return data.user
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed')
  }
})

export const register = createAsyncThunk('auth/register', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/register', formData)
    if (data.token) localStorage.setItem('bc_token', data.token)
    return data.user
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed')
  }
})

export const logout = createAsyncThunk('auth/logout', async () => {
  await api.get('/api/auth/logout').catch(() => {})
  localStorage.removeItem('bc_token')
})

export const updateProfile = createAsyncThunk('auth/updateProfile', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await api.put('/api/auth/profile', formData)
    return data.user
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed')
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: true, error: null, isAuthenticated: false },
  reducers: {
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      // loadUser
      .addCase(loadUser.pending, (state) => { state.loading = true })
      .addCase(loadUser.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload; state.isAuthenticated = true })
      .addCase(loadUser.rejected, (state) => { state.loading = false; state.user = null; state.isAuthenticated = false })
      // login
      .addCase(login.pending, (state) => { state.loading = true; state.error = null })
      .addCase(login.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload; state.isAuthenticated = true })
      .addCase(login.rejected, (state, { payload }) => { state.loading = false; state.error = payload })
      // register
      .addCase(register.pending, (state) => { state.loading = true; state.error = null })
      .addCase(register.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload; state.isAuthenticated = true })
      .addCase(register.rejected, (state, { payload }) => { state.loading = false; state.error = payload })
      // logout
      .addCase(logout.fulfilled, (state) => { state.user = null; state.isAuthenticated = false; state.loading = false })
      // updateProfile
      .addCase(updateProfile.pending, (state) => { state.loading = true })
      .addCase(updateProfile.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload })
      .addCase(updateProfile.rejected, (state, { payload }) => { state.loading = false; state.error = payload })
  },
})

export const { clearError } = authSlice.actions
export default authSlice.reducer
