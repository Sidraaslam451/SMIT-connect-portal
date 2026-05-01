// src/redux/authSlice.js

import { createSlice } from '@reduxjs/toolkit'

// ✅ Pehle localStorage se data lo
const savedAuth = localStorage.getItem('auth')
const initialState = savedAuth
  ? JSON.parse(savedAuth)
  : {
      user: null,
      role: null,
      isLoggedIn: false,
    }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload.user
      state.role = action.payload.role
      state.isLoggedIn = true
      // ✅ Login hote hi save karo
      localStorage.setItem('auth', JSON.stringify({
        user: action.payload.user,
        role: action.payload.role,
        isLoggedIn: true,
      }))
    },
    logout: (state) => {
      state.user = null
      state.role = null
      state.isLoggedIn = false
      // ✅ Logout par clear karo
      localStorage.removeItem('auth')
    },
  },
})

export const { loginSuccess, logout } = authSlice.actions
export default authSlice.reducer