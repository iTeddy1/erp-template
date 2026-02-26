import { UserRoleType } from '@/config/permissions'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface User {
  id: string
  name: string
  email: string
  role: UserRoleType
  department: string | null
}

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
}

// Initialize state from localStorage to persist login on refresh
const loadInitialState = (): AuthState => {
  try {
    const token = localStorage.getItem('accessToken')
    const userStr = localStorage.getItem('user')

    if (token && userStr) {
      const user = JSON.parse(userStr)
      return {
        user,
        accessToken: token,
        isAuthenticated: true,
      }
    }
  } catch (error) {
    console.error('Failed to load auth state from localStorage:', error)
  }

  return {
    user: null,
    accessToken: null,
    isAuthenticated: false,
  }
}

const initialState: AuthState = loadInitialState()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string }>,
    ) => {
      const { user, accessToken } = action.payload
      state.user = user
      state.accessToken = accessToken
      state.isAuthenticated = true

      // Persist to localStorage
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('user', JSON.stringify(user))
    },
    logout: (state) => {
      state.user = null
      state.accessToken = null
      state.isAuthenticated = false

      // Clear localStorage
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        localStorage.setItem('user', JSON.stringify(state.user))
      }
    },
  },
})

export const { setCredentials, logout, updateUser } = authSlice.actions
export default authSlice.reducer

// Selectors
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.isAuthenticated
export const selectAccessToken = (state: { auth: AuthState }) =>
  state.auth.accessToken
export const selectUserRole = (state: { auth: AuthState }) =>
  state.auth.user?.role
