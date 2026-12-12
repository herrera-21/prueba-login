import { useCallback, useEffect, useMemo, useState } from 'react'
import { loginRequest, meRequest } from '../api/auth'
import {
  setUnauthorizedHandler,
  TOKEN_KEY,
  USER_KEY,
} from '../api/client'
import { AuthContext } from './authContext.js'

function readStoredUser() {
  try {
    const rawUser = localStorage.getItem(USER_KEY)
    return rawUser ? JSON.parse(rawUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(readStoredUser)
  const [status, setStatus] = useState(() =>
    localStorage.getItem(TOKEN_KEY) ? 'loading' : 'anonymous',
  )

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setStatus('anonymous')
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  useEffect(() => {
    let cancelled = false

    async function validateSession() {
      const storedToken = localStorage.getItem(TOKEN_KEY)

      if (!storedToken) {
        setStatus('anonymous')
        return
      }

      try {
        const currentUser = await meRequest()

        if (cancelled) return

        localStorage.setItem(USER_KEY, JSON.stringify(currentUser))
        setToken(storedToken)
        setUser(currentUser)
        setStatus('authenticated')
      } catch {
        if (cancelled) return
        clearSession()
      }
    }

    validateSession()

    return () => {
      cancelled = true
    }
  }, [clearSession])

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password)

    localStorage.setItem(TOKEN_KEY, data.accessToken)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))

    setToken(data.accessToken)
    setUser(data.user)
    setStatus('authenticated')

    return data.user
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({
      token,
      user,
      status,
      isAuthenticated: status === 'authenticated',
      login,
      logout,
      hasRole: (role) => Boolean(user?.roles?.includes(role)),
    }),
    [token, user, status, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
