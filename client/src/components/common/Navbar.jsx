import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../contexts/ThemeContext'
import { Sun, Moon, LogOut, User } from 'lucide-react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-18 py-3">
          <Link to="/" className="text-2xl font-bold text-slate-900 tracking-normal">
            SaaS Platform
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md text-slate-500 hover:text-primary-700 hover:bg-primary-50 transition"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {user ? (
              <>
                <Link to="/plans" className="text-sm font-medium text-slate-600 hover:text-primary-700">
                  Plans
                </Link>
                <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-primary-700">
                  Dashboard
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 p-2 rounded-md hover:bg-primary-50">
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=14b8a6&color=fff`}
                      alt={user.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="text-sm font-medium text-slate-700 hidden md:block">{user.name}</span>
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg border border-slate-200 shadow-lg py-2 hidden group-hover:block">
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-primary-50">
                      <User size={16} /> Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 w-full hover:bg-rose-50 text-rose-600"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-primary-700">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary px-4 py-2"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
