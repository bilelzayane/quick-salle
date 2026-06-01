import axios, { AxiosError } from 'axios'
import { User, LoginCredentials, RegisterData, TokenResponse, Salle, SalleCreate, Reservation, ReservationCreate, TypeSalle, Equipement } from '../types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

const authAxios = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<TokenResponse> => {
    try {
      const response = await authAxios.post<TokenResponse>('/auth/login', credentials)
      return response.data
    } catch (error) {
      const axiosError = error as AxiosError<{ detail: string }>
      throw axiosError
    }
  },

  register: async (data: RegisterData): Promise<User> => {
    try {
      const response = await authAxios.post<User>('/auth/register', data)
      return response.data
    } catch (error) {
      const axiosError = error as AxiosError<{ detail: string }>
      throw axiosError
    }
  },

  getCurrentUser: async (token: string): Promise<User> => {
    try {
      const response = await authAxios.get<User>('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      return response.data
    } catch (error) {
      const axiosError = error as AxiosError<{ detail: string }>
      throw axiosError
    }
  },
}

export const sallesApi = {
  getAll: async (typeId?: number, disponible?: boolean): Promise<Salle[]> => {
    const params = new URLSearchParams()
    if (typeId) params.append('type_id', typeId.toString())
    if (disponible !== undefined) params.append('disponible', disponible.toString())
    const response = await api.get<Salle[]>(`/salles?${params.toString()}`)
    return response.data
  },

  getById: async (id: number): Promise<Salle> => {
    const response = await api.get<Salle>(`/salles/${id}`)
    return response.data
  },

  create: async (data: SalleCreate): Promise<Salle> => {
    const response = await api.post<Salle>('/salles', data)
    return response.data
  },

  update: async (id: number, data: Partial<SalleCreate>): Promise<Salle> => {
    const response = await api.put<Salle>(`/salles/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/salles/${id}`)
  },
}

export const typesSallesApi = {
  getAll: async (): Promise<TypeSalle[]> => {
    const response = await api.get<TypeSalle[]>('/types-salles')
    return response.data
  },

  create: async (data: { libelle: string; description?: string }): Promise<TypeSalle> => {
    const response = await api.post<TypeSalle>('/types-salles', data)
    return response.data
  },

  update: async (id: number, data: { libelle: string; description?: string }): Promise<TypeSalle> => {
    const response = await api.put<TypeSalle>(`/types-salles/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/types-salles/${id}`)
  },
}

export const equipementsApi = {
  getAll: async (): Promise<Equipement[]> => {
    const response = await api.get<Equipement[]>('/equipements')
    return response.data
  },

  create: async (data: { nom: string; description?: string }): Promise<Equipement> => {
    const response = await api.post<Equipement>('/equipements', data)
    return response.data
  },

  update: async (id: number, data: { nom: string; description?: string }): Promise<Equipement> => {
    const response = await api.put<Equipement>(`/equipements/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/equipements/${id}`)
  },
}

export const reservationsApi = {
  getAll: async (userId?: number, salleId?: number): Promise<Reservation[]> => {
    const params = new URLSearchParams()
    if (userId) params.append('user_id', userId.toString())
    if (salleId) params.append('salle_id', salleId.toString())
    const response = await api.get<Reservation[]>(`/reservations?${params.toString()}`)
    return response.data
  },

  getById: async (id: number): Promise<Reservation> => {
    const response = await api.get<Reservation>(`/reservations/${id}`)
    return response.data
  },

  create: async (data: ReservationCreate): Promise<Reservation> => {
    const response = await api.post<Reservation>('/reservations', data)
    return response.data
  },

  update: async (id: number, statut: string): Promise<Reservation> => {
    const response = await api.put<Reservation>(`/reservations/${id}`, { statut })
    return response.data
  },

  confirm: async (id: number): Promise<Reservation> => {
    const response = await api.put<Reservation>(`/reservations/${id}/confirm`)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/reservations/${id}`)
  },
}

api.interceptors.request.use(
  (config) => {
    if (config.url?.startsWith('/auth/login') || config.url?.startsWith('/auth/register')) {
      return config
    }


    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

let isLoggingIn = false

export const setLoggingIn = (value: boolean) => {
  isLoggingIn = value
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url || ''
    if (url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/me')) {
      return Promise.reject(error)
    }

    if (isLoggingIn) {
      return Promise.reject(error)
    }


    if (error.response?.status === 401 || error.response?.status === 403) {
      const currentPath = window.location.pathname

      if (currentPath === '/login' || currentPath === '/register') {
        return Promise.reject(error)
      }

    }
    return Promise.reject(error)
  }
)

export const adminApi = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/admin/users')
    return response.data
  },

  getUserById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/admin/users/${id}`)
    return response.data
  },

  updateUser: async (id: number, data: Partial<User>): Promise<User> => {
    const response = await api.put<User>(`/admin/users/${id}`, data)
    return response.data
  },

  updateUserRole: async (id: number, role: 'admin' | 'client'): Promise<User> => {
    const response = await api.put<User>(`/admin/users/${id}/role`, { role })
    return response.data
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/admin/users/${id}`)
  },
}

export default api



