import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../api'

export const fetchRestaurants = createAsyncThunk(
  'restaurants/fetchAll',
  async ({ keyword = '', isVeg = false, sort = '' } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams()
      if (keyword) params.set('keyword', keyword)
      if (isVeg) params.set('isVeg', 'true')
      if (sort) params.set('sort', sort)
      const { data } = await api.get(`/api/restaurants?${params}`)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch restaurants')
    }
  }
)

export const fetchRestaurantById = createAsyncThunk(
  'restaurants/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/api/restaurants/${id}`)
      return data.restaurant
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Restaurant not found')
    }
  }
)

export const fetchFoods = createAsyncThunk(
  'restaurants/fetchFoods',
  async (restaurantId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/api/restaurants/${restaurantId}/foods`)
      return data.foods
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch foods')
    }
  }
)

export const createRestaurant = createAsyncThunk(
  'restaurants/create',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/restaurants', formData)
      return data.restaurant
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create')
    }
  }
)

export const deleteRestaurant = createAsyncThunk(
  'restaurants/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/api/restaurants/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete')
    }
  }
)

export const addFood = createAsyncThunk(
  'restaurants/addFood',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/api/foods', formData)
      return data.food
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to add food')
    }
  }
)

export const deleteFood = createAsyncThunk(
  'restaurants/deleteFood',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/api/foods/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete food')
    }
  }
)

export const submitReview = createAsyncThunk(
  'restaurants/submitReview',
  async ({ restaurantId, rating, comment }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/api/restaurants/${restaurantId}/reviews`, { rating, comment })
      return data.restaurant
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to submit review')
    }
  }
)

const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState: {
    list: [], count: 0, loading: false, error: null,
    current: null, currentLoading: false,
    foods: [], foodsLoading: false,
    filters: { keyword: '', isVeg: false, sort: '' },
  },
  reducers: {
    setFilters: (state, { payload }) => { state.filters = { ...state.filters, ...payload } },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRestaurants.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchRestaurants.fulfilled, (state, { payload }) => {
        state.loading = false; state.list = payload.restaurants; state.count = payload.count
      })
      .addCase(fetchRestaurants.rejected, (state, { payload }) => { state.loading = false; state.error = payload })

      .addCase(fetchRestaurantById.pending, (state) => { state.currentLoading = true })
      .addCase(fetchRestaurantById.fulfilled, (state, { payload }) => { state.currentLoading = false; state.current = payload })
      .addCase(fetchRestaurantById.rejected, (state) => { state.currentLoading = false })

      .addCase(fetchFoods.pending, (state) => { state.foodsLoading = true; state.foods = [] })
      .addCase(fetchFoods.fulfilled, (state, { payload }) => { state.foodsLoading = false; state.foods = payload || [] })
      .addCase(fetchFoods.rejected, (state) => { state.foodsLoading = false })

      .addCase(createRestaurant.fulfilled, (state, { payload }) => { state.list.unshift(payload); state.count += 1 })
      .addCase(deleteRestaurant.fulfilled, (state, { payload }) => {
        state.list = state.list.filter(r => r._id !== payload); state.count -= 1
      })
      .addCase(addFood.fulfilled, (state, { payload }) => { state.foods.push(payload) })
      .addCase(deleteFood.fulfilled, (state, { payload }) => { state.foods = state.foods.filter(f => f._id !== payload) })
      .addCase(submitReview.fulfilled, (state, { payload }) => {
        if (state.current?._id === payload._id) state.current = payload
        const idx = state.list.findIndex(r => r._id === payload._id)
        if (idx !== -1) state.list[idx] = payload
      })
  },
})

export const { setFilters, clearError } = restaurantSlice.actions
export default restaurantSlice.reducer
