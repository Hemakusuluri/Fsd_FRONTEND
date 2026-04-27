import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('mc_token')
    const userData = localStorage.getItem('mc_user')
    if (token && userData) {
      try { setUser(JSON.parse(userData)) } catch { localStorage.clear() }
    }
    setLoading(false)
  }, [])

  const login = (data) => {
    localStorage.setItem('mc_token', data.token)
    localStorage.setItem('mc_user', JSON.stringify(data))
    setUser(data)
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
