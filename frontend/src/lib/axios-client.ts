// src/lib/api-client.ts
import axios from 'axios'
import { toast } from 'sonner'

// 1. Setup Base URL chuẩn
// Backend Phase 1 chạy ở port 4000
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 2. Request Interceptor: Gắn Token
apiClient.interceptors.request.use(
  (config) => {
    // ⚠️ QUAN TRỌNG: Backend trả về 'accessToken', nên ta thống nhất lưu key là 'accessToken'
    const token = localStorage.getItem('accessToken')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 3. Response Interceptor: Xử lý Data & Lỗi 401/403
apiClient.interceptors.response.use(
  (response) => {
    // Backend trả về: { success: true, data: {...}, message: "..." }
    // Ta return response.data để component nhận được object trên luôn
    return response.data
  },
  (error) => {
    const status = error.response?.status
    const data = error.response?.data

    // 4. Auto Logout khi Token hết hạn (401)
    if (status === 401) {
      // Xóa sạch dấu vết user
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')

      // Redirect về login nếu chưa ở đó
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    // 5. Handle Forbidden (403) - User doesn't have permission
    if (status === 403) {
      const message =
        data?.message || 'Bạn không có quyền thực hiện thao tác này'
      toast.error('Không có quyền truy cập', {
        description: message,
        duration: 5000,
      })
    }

    // Trả về lỗi để React Query hứng (useMutation sẽ nhảy vào onError)
    return Promise.reject(data || error.message)
  },
)

export default apiClient
