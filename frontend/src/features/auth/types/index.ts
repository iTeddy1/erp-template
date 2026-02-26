export interface LoginCredentials {
  email: string
  password: string
}

export interface User {
  id: string
  name: string
  email: string
  roleId: string
  createdAt: string
  role?: {
    id: string
    code: string
    name: string
  }
}

export interface AuthResponse {
  success: boolean
  message: string
  data: {
    user: User
    accessToken: string
  }
}

export interface MeResponse {
  success: boolean
  message: string
  data: User
}
