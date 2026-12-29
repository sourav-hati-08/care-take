import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext } from './useAuth'

// Holds authenticated session strictly in React memory.
// The JWT itself lives only inside an HTTP-only cookie set by the Express backend.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    setUnauthorizedHandler(() => {
      setUser(null)
    })

    async function restoreSession() {
      try {
        const currentUser = await fetchCurrentUser()
        if (active) setUser(currentUser)
      } catch {
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreSession()

    return () => {
      active = false
      setUnauthorizedHandler(null)
    }
  }, [])

  const register = useCallback(async (payload) => {
    const newUser = await registerUser(payload)
    setUser(newUser)
    return newUser
  }, [])

  const login = useCallback(async (payload) => {
    const loggedInUser = await loginUser(payload)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, register, login, logout }),
    [user, loading, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
