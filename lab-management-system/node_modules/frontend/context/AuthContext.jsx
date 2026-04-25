import { createContext, useContext, useState } from 'react'
import toast from 'react-hot-toast'
import { demoUsers } from '../data/seedData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const raw = localStorage.getItem('lims-current-user')
    return raw ? JSON.parse(raw) : null
  })

  const login = (email, password) => {
    const user = demoUsers.find(
      (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password
    )

    if (!user) {
      toast.error('Invalid input')
      return { success: false }
    }

    setCurrentUser(user)
    localStorage.setItem('lims-current-user', JSON.stringify(user))
    toast.success(`Welcome back, ${user.name.split(' ')[0]}`)
    return { success: true, user }
  }

  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem('lims-current-user')
    toast.success('Logged out successfully')
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, demoUsers }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
