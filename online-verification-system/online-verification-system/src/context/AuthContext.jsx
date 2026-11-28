import { createContext, useContext, useEffect, useState } from 'react'
import apiClient, { getApiErrorMessage } from '../api/client'

const AuthContext = createContext(null)

const SESSION_KEY = 'ovs_current_user'
const TOKEN_KEY = 'ovs_access_token'
const REFRESH_KEY = 'ovs_refresh_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return

    apiClient
      .get('/auth/me/')
      .then((res) => {
        localStorage.setItem(SESSION_KEY, JSON.stringify(res.data))
        setUser(res.data)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_KEY)
        localStorage.removeItem(SESSION_KEY)
        setUser(null)
      })
  }, [])

  const saveSession = (data) => {
    if (data.access) localStorage.setItem(TOKEN_KEY, data.access)
    if (data.refresh) localStorage.setItem(REFRESH_KEY, data.refresh)
    if (data.user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(data.user))
      setUser(data.user)
    }
  }

  const login = async (email, password) => {
    try {
      const res = await apiClient.post('/auth/login/', {
        email: email.trim().toLowerCase(),
        password,
      })
      saveSession(res.data)
      return { success: true, user: res.data.user }
    } catch (err) {
      return {
        success: false,
        message: getApiErrorMessage(err, 'Invalid email or password.'),
      }
    }
  }

  const register = async ({ name, email, password, phone, businessName }) => {
    try {
      const res = await apiClient.post('/auth/register/', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone,
        businessName,
      })
      saveSession(res.data)
      return { success: true, user: res.data.user }
    } catch (err) {
      return {
        success: false,
        message: getApiErrorMessage(err, 'Unable to create account.'),
      }
    }
  }

  const updateUser = async (updates) => {
    if (!user) return { success: false }

    try {
      const res = await apiClient.patch('/auth/me/', updates)
      localStorage.setItem(SESSION_KEY, JSON.stringify(res.data))
      setUser(res.data)
      return { success: true, user: res.data }
    } catch (err) {
      return {
        success: false,
        message: getApiErrorMessage(err, 'Failed to update profile.'),
      }
    }
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        updateUser,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
