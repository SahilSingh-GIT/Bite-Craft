import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api'

export const placeOrder = createAsyncThunk('orders/place', async (address, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/orders', { address })
    return data.order
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to place order')
  }
})

export const fetchMyOrders = createAsyncThunk('orders/fetchMine', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/api/orders')
    return data.orders
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const fetchOrderById = createAsyncThunk('orders/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/api/orders/${id}`)
    return data.order
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const orderSlice = createSlice({
  name: 'orders',
  initialState: { list: [], current: null, loading: false, error: null, placed: null },
  reducers: {
    clearPlaced: (state) => { state.placed = null },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => { state.loading = true; state.error = null })
      .addCase(placeOrder.fulfilled, (state, { payload }) => { state.loading = false; state.placed = payload; state.list.unshift(payload) })
      .addCase(placeOrder.rejected, (state, { payload }) => { state.loading = false; state.error = payload })
      .addCase(fetchMyOrders.pending, (state) => { state.loading = true })
      .addCase(fetchMyOrders.fulfilled, (state, { payload }) => { state.loading = false; state.list = payload || [] })
      .addCase(fetchMyOrders.rejected, (state) => { state.loading = false })
      .addCase(fetchOrderById.pending, (state) => { state.loading = true })
      .addCase(fetchOrderById.fulfilled, (state, { payload }) => { state.loading = false; state.current = payload })
      .addCase(fetchOrderById.rejected, (state) => { state.loading = false })
  },
})

export const { clearPlaced, clearError } = orderSlice.actions
export default orderSlice.reducer
