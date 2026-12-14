import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { apiRequest } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const requestId = useRef(0)

  const loadUser = useCallback(async () => {
    const currentRequest = ++requestId.current
    setStatus('loading')
    try {
      const { user: currentUser } = await apiRequest('/api/auth/me')
      if (currentRequest !== requestId.current) return
      setUser(currentUser)
      setStatus('authenticated')
    } catch (error) {
      if (currentRequest !== requestId.current) return
      setUser(null)
      setStatus(error.status === 401 ? 'unauthenticated' : 'error')
    }
  }, [])

  useEffect(() => {
    let active = true
    const currentRequest = ++requestId.current
    apiRequest('/api/auth/me')
      .then(({ user: currentUser }) => {
        if (!active || currentRequest !== requestId.current) return
        setUser(currentUser)
        setStatus('authenticated')
      })
      .catch((error) => {
        if (!active || currentRequest !== requestId.current) return
        setUser(null)
        setStatus(error.status === 401 ? 'unauthenticated' : 'error')
      })
    return () => {
      active = false
      requestId.current += 1
    }
  }, [])

  const login = useCallback(async ({ email, password, remember, role }) => {
    const currentRequest = ++requestId.current
    try {
      const { user: signedInUser } = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, remember, role }),
        retryOnUnauthorized: false,
      })
      if (currentRequest !== requestId.current) return signedInUser
      setUser(signedInUser)
      setStatus('authenticated')
      return signedInUser
    } catch (error) {
      if (currentRequest === requestId.current) {
        setUser(null)
        setStatus('unauthenticated')
      }
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST', retryOnUnauthorized: false })
    requestId.current += 1
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const value = useMemo(() => ({
    user,
    status,
    login,
    logout,
    refreshUser: loadUser,
  }), [user, status, login, logout, loadUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider.')
  return context
}
