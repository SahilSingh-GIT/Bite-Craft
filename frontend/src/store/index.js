import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import restaurantReducer from './restaurantSlice'
import cartReducer from './cartSlice'
import orderReducer from './orderSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    restaurants: restaurantReducer,
    cart: cartReducer,
    orders: orderReducer,
  },
})

export default store
