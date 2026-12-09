import { createContext, useState, useEffect, useContext } from 'react'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode'

const AuthContext = createContext()
const clientRoles = ['student', 'faculty']

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)
  
  // Set up axios defaults
  axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000'
  
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (token) {
          // Set the authorization header for all requests
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          // Fetch current user data
          const response = await axios.get('/api/auth/me')
          if (clientRoles.includes(response.data.role)) {
            setCurrentUser(response.data)
          } else {
            localStorage.removeItem('token')
            setToken(null)
            setCurrentUser(null)
            delete axios.defaults.headers.common['Authorization']
          }
        }
      } catch (error) {
        console.error('Authentication error:', error)
        // Clear auth data if token is invalid
        localStorage.removeItem('token')
        setToken(null)
        setCurrentUser(null)
      } finally {
        setLoading(false)
      }
    }
    
    initAuth()
  }, [token])
  
  // Login function
  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password })
      const { token: newToken, user } = response.data

      if (!clientRoles.includes(user.role)) {
        localStorage.removeItem('token')
        setToken(null)
        setCurrentUser(null)
        delete axios.defaults.headers.common['Authorization']
        throw 'This account cannot sign in to the student/faculty app. Use the admin app instead.'
      }
      
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setCurrentUser(user)
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
      
      return user
    } catch (error) {
      throw error.response?.data?.message || error.message || error || 'Login failed'
    }
  }
  
  // Register function
  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData)
      const { token: newToken, user } = response.data

      if (!clientRoles.includes(user.role)) {
        throw 'Registration is only available for student and faculty accounts.'
      }
      
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setCurrentUser(user)
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
      
      return user
    } catch (error) {
      throw error.response?.data?.message || error.message || error || 'Registration failed'
    }
  }
  
  // Logout function
  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setCurrentUser(null)
    delete axios.defaults.headers.common['Authorization']
  }
  
  // Check if token is expired
  const isTokenExpired = () => {
    if (!token) return true
    
    try {
      const decoded = jwtDecode(token)
      return decoded.exp * 1000 < Date.now()
    } catch (error) {
      return true
    }
  }
  
  const value = {
    currentUser,
    loading,
    login,
    register,
    logout,
    isTokenExpired,
    isAuthenticated: !!token && !isTokenExpired() && clientRoles.includes(currentUser?.role)
  }
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}