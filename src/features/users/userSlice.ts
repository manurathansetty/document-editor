// src/features/user/userSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { loginUserThunk, signupUserThunk } from './userThunks'

interface UserState {
  name: string | null
  email: string | null
  isLoggedIn: boolean
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

// Initial state
const initialState: UserState = {
  name: null,
  email: null,
  isLoggedIn: false,
  status: 'idle',
  error: null
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ name: string; email: string }>) => {
      state.name = action.payload.name
      state.email = action.payload.email
      state.isLoggedIn = true
    },
    logout: state => {
      state.name = null
      state.email = null
      state.isLoggedIn = false
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (action.payload?.success) {
          state.name = action.payload.user || null
          state.email = action.meta.arg.email
          state.isLoggedIn = true
          state.error = null
        } else {
          state.error = action.payload?.message || 'Login failed'
        }
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Login failed'
      })
      .addCase(signupUserThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(signupUserThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (action.payload?.success) {
          state.name = action.payload.user || null
          state.email = action.meta.arg.email
          state.isLoggedIn = true
          state.error = null
        } else {
          state.error = action.payload?.message || 'Signup failed'
        }
      })
      .addCase(signupUserThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Signup failed'
      })
  }
})

// Export actions
export const { login, logout } = userSlice.actions

// Export reducer
export default userSlice.reducer
