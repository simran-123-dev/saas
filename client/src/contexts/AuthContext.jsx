import React, { useState, useEffect } from 'react'
import { AuthContext } from './auth-context'
import { authService } from '../services/auth.service'
import toast from 'react-hot-toast'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('accessToken'))

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('accessToken')
      if (storedToken) {
        try {
          const userData = await authService.getProfile()
          setUser(userData)
          setToken(storedToken)
        } catch (error) {
          console.error('Auth initialization error:', error)
          localStorage.removeItem('accessToken')
          setToken(null)
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authService.login({ email, password })
      const { user, accessToken } = response.data.data
      
      localStorage.setItem('accessToken', accessToken)
      setUser(user)
      setToken(accessToken)
      
      toast.success('Welcome back! 🎉')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Login failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const register = async (userData) => {
    try {
      await authService.register(userData)
      toast.success('Registration successful! Please verify your email.')
      return { success: true }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed')
      return { success: false, error: error.response?.data?.message }
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('accessToken')
      setUser(null)
      setToken(null)
      toast.success('Logged out successfully')
    }
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'tenant_admin' || user?.role === 'admin' || user?.role === 'super_admin',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
