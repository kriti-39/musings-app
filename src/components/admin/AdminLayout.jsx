import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import NotificationBell from '../shared/NotificationBell'
import { NewVersionBanner, NewVersionMenuItem } from '../shared/NewVersion'
import {
  RiDashboardLine, RiUserLine, RiCalendarLine, RiListCheck2,
  RiMoneyDollarCircleLine, RiMenuLine, RiCloseLine, RiLogoutBoxLine,
  RiSunLine, RiMoonLine, RiSettings3Line
} from 'react-icons/ri'

const navItems = [
  { to: '/admin/dashboard', icon: RiDashboardLine, label: 'Dashboard' },
  { to: '/admin/students', icon: RiUserLine, label: 'Students' },
  { to: '/admin/classes', icon: RiListCheck2, label: 'Classes' },
  { to: '/admin/schedule', icon: RiCalendarLine, label: 'Schedule' },
  { to: '/admin/fees', icon: RiMoneyDollarCircleLine, label: 'Fees' },
  { to: '/admin/settings', icon: RiSettings3Line, label: 'Settings' },
]

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut(auth)
    navigate('/login')
  }

  return (
    <div className="min-h-dvh bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 z-30
        flex flex-col transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        <div className="px-6 py-5 border-b border-gray-100">
          <p className="text-xs text-gray-400 uppercase tracking-widest">Admin</p>
          <h1 className="text-base font-semibold text-gray-800 mt-0.5">Deva's Classes</h1>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                ${isActive
                  ? 'bg-amber-50 text-amber-600 font-medium'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          <NewVersionMenuItem onNavigate={() => setSidebarOpen(false)} />
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          <div className="px-3 py-2 mb-1">
            <p className="text-xs font-medium text-gray-700 truncate">{user?.name || 'Admin'}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={toggle}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-colors w-full"
          >
            {dark ? <RiSunLine size={18} /> : <RiMoonLine size={18} />}
            {dark ? 'Light mode' : 'Dark mode'}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-colors w-full"
          >
            <RiLogoutBoxLine size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500">
            <RiMenuLine size={22} />
          </button>
          <span className="text-sm font-semibold text-gray-800">Deva's Classes</span>
          <NotificationBell />
        </header>

        <div className="hidden lg:flex justify-end px-6 py-3 bg-white border-b border-gray-100">
          <NotificationBell />
        </div>

        <NewVersionBanner />

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
