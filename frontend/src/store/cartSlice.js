import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api'

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/api/cart')
    return data.cart
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const addToCart = createAsyncThunk('cart/add', async ({ foodId, restaurantId, quantity = 1 }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/cart/add', { foodId, restaurantId, quantity })
    return data.cart
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add to cart')
  }
})

export const updateCartItem = createAsyncThunk('cart/update', async ({ foodId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.put('/api/cart/update', { foodId, quantity })
    return data.cart
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const removeFromCart = createAsyncThunk('cart/remove', async (foodId, { rejectWithValue }) => {
  try {
    const { data } = await api.delete('/api/cart/remove', { data: { foodId } })
    return data.cart
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const clearCartAPI = createAsyncThunk('cart/clear', async () => {
  await api.delete('/api/cart/clear')
  return null
})

export const validateCoupon = createAsyncThunk('cart/coupon', async ({ code, amount }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/coupons/validate', { code, amount })
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid coupon')
  }
})

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: null, loading: false, error: null,
    coupon: null, couponError: null, couponLoading: false,
  },
  reducers: {
    clearCartState: (state) => { state.cart = null },
    clearCoupon: (state) => { state.coupon = null; state.couponError = null },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true })
      .addCase(fetchCart.fulfilled, (state, { payload }) => { state.loading = false; state.cart = payload })
      .addCase(fetchCart.rejected, (state) => { state.loading = false })

      .addCase(addToCart.pending, (state) => { state.loading = true; state.error = null })
      .addCase(addToCart.fulfilled, (state, { payload }) => { state.loading = false; state.cart = payload })
      .addCase(addToCart.rejected, (state, { payload }) => { state.loading = false; state.error = payload })

      .addCase(updateCartItem.fulfilled, (state, { payload }) => { state.cart = payload })
      .addCase(removeFromCart.fulfilled, (state, { payload }) => { state.cart = payload })
      .addCase(clearCartAPI.fulfilled, (state) => { state.cart = null; state.coupon = null })

      .addCase(validateCoupon.pending, (state) => { state.couponLoading = true; state.couponError = null })
      .addCase(validateCoupon.fulfilled, (state, { payload }) => {
        state.couponLoading = false
        if (payload.success) { state.coupon = payload } 
        else { state.couponError = payload.message; state.coupon = null }
      })
      .addCase(validateCoupon.rejected, (state, { payload }) => { state.couponLoading = false; state.couponError = payload })
  },
})

export const { clearCartState, clearCoupon, clearError } = cartSlice.actions
export default cartSlice.reducer
