
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

function AdminLayout({ user, onLogout }) {
  const navigate = useNavigate()

  const links = [
    { name: 'Overview', path: '/admin', icon: '◫' },
    { name: 'Products', path: '/admin/products', icon: '▦' },
    { name: 'Categories', path: '/admin/categories', icon: '◈' },
    { name: 'Orders', path: '/admin/orders', icon: '▤' },
    { name: 'Customers', path: '/admin/customers', icon: '♙' },
  ]

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f5f6fa] dark:bg-[#080b14] text-gray-900 dark:text-white transition-colors duration-300">

      {/* SIDEBAR */}
      <aside className="w-full md:w-72 md:min-h-screen md:sticky md:top-0 md:h-screen shrink-0 p-4 md:p-5">
        <div className="h-full flex flex-col bg-white/80 dark:bg-[#111827]/80 backdrop-blur-2xl border border-gray-200/70 dark:border-white/10 rounded-[2rem] shadow-sm p-5">

          {/* BRAND */}
          <div className="flex items-center gap-3 px-2 py-3 mb-9">
            <div className="w-12 h-12 rounded-2xl bg-gray-950 dark:bg-white text-white dark:text-gray-950 flex items-center justify-center text-2xl font-bold shadow-lg">
              N
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                NOVA<span className="text-indigo-500">.</span>
              </h1>
              <p className="text-[10px] tracking-[0.25em] text-gray-400 font-semibold">
                ADMIN STUDIO
              </p>
            </div>
          </div>

          {/* NAVIGATION */}
          <div className="mb-4 px-3 text-[10px] font-bold tracking-[0.2em] text-gray-400">
            WORKSPACE
          </div>

          <nav className="space-y-2">
            {links.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/admin'}
                className={({ isActive }) =>
                  `group flex items-center gap-4 px-4 py-3.5 rounded-2xl font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-gray-950 dark:bg-white text-white dark:text-gray-950 shadow-lg shadow-gray-950/10'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-950 dark:hover:text-white'
                  }`
                }
              >
                <span className="text-xl w-6 text-center">
                  {link.icon}
                </span>
                <span>{link.name}</span>
                <span className="ml-auto opacity-60">›</span>
              </NavLink>
            ))}
          </nav>

          {/* ACCOUNT */}
          <div className="mt-auto pt-6 border-t border-gray-200 dark:border-white/10">
            <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 mb-4">
              ACCOUNT
            </p>

            <div className="flex items-center gap-3 px-2 mb-5">
              <div className="w-11 h-11 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold">
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">
                  {user?.name || 'Administrator'}
                </p>
                <p className="text-xs text-gray-400">
                  Store Administrator
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition"
            >
              <span>↗</span>
              Back to Store
            </button>

            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
            >
              <span>⇥</span>
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 p-4 md:p-8 lg:p-10">
        <div className="max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AdminLayout
