
import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

function Navbar({
  cartCount = 0,
  onOpenCart,
  user,
  onLogout,
  theme = 'light',
  onToggleTheme,
}) {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isDark = theme === 'dark'

  useEffect(() => {
    const sectionId = location.state?.scrollTo

    if (location.pathname === '/' && sectionId) {
      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      })
    }
  }, [location.key, location.pathname, location.state])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  function goHome() {
    setMobileMenuOpen(false)

    if (location.pathname !== '/') {
      navigate('/')
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function goToSection(sectionId) {
    setMobileMenuOpen(false)

    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } })
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  const navLink =
    'px-4 py-2 text-[13px] font-medium tracking-wide text-gray-600 transition-colors duration-200 hover:text-black dark:text-gray-300 dark:hover:text-white'

  const iconButton =
    'relative flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'

  return (
    <>
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200/70 bg-white/85 backdrop-blur-2xl transition-colors duration-300 dark:border-gray-800/70 dark:bg-gray-950/85">

        <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">

          {/* BRAND */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="NOVA home"
            className="shrink-0 text-[25px] font-bold tracking-[-1.8px] text-gray-950 dark:text-white"
          >
            NovaBd<span className="text-indigo-600">.</span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center md:flex">
            <button onClick={goHome} className={navLink}>
              Home
            </button>

            <button
              onClick={() => goToSection('products')}
              className={navLink}
            >
              Products
            </button>

            <button
              onClick={() => goToSection('categories')}
              className={navLink}
            >
              Categories
            </button>
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-2 md:flex">

            {/* THEME */}
            <button
              type="button"
              onClick={onToggleTheme}
              className={iconButton}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              aria-pressed={isDark}
            >
              {isDark ? (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
                </svg>
              )}
            </button>

            {/* CART */}
            <button
              onClick={onOpenCart}
              className={`${iconButton} ml-1`}
              aria-label={`Open shopping cart, ${cartCount} items`}
              title="Shopping cart"
            >
              <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[9px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <span className="mx-3 h-5 w-px bg-gray-200 dark:bg-gray-700" />

            {user ? (
              <>
                <button
                  onClick={() => navigate('/profile')}
                  className="px-2 text-[13px] font-medium text-gray-600 transition hover:text-black dark:text-gray-300 dark:hover:text-white"
                >
                  {user.name || 'Account'}
                </button>

                <button
                  onClick={onLogout}
                  className="ml-2 rounded-full bg-gray-900 px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-indigo-600 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-[13px] font-medium text-gray-600 transition hover:text-black dark:text-gray-300 dark:hover:text-white"
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  className="ml-1 rounded-full bg-gray-900 px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-indigo-600 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-1 md:hidden">

            <button
              type="button"
              onClick={onToggleTheme}
              className={iconButton}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              aria-pressed={isDark}
            >
              {isDark ? (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
                </svg>
              )}
            </button>

            <button
              onClick={onOpenCart}
              className={`${iconButton} ml-1`}
              aria-label={`Open shopping cart, ${cartCount} items`}
            >
              <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[9px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(open => !open)}
              className={`${iconButton} ml-1`}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <path d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="absolute left-0 right-0 top-full border-t border-gray-200/70 bg-white/95 px-6 py-7 shadow-xl backdrop-blur-2xl dark:border-gray-800 dark:bg-gray-950/95 md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col">

              <button
                onClick={goHome}
                className="border-b border-gray-100 py-4 text-left text-lg font-semibold tracking-tight text-gray-900 dark:border-gray-800 dark:text-white"
              >
                Home
              </button>

              <button
                onClick={() => goToSection('products')}
                className="border-b border-gray-100 py-4 text-left text-lg font-semibold tracking-tight text-gray-900 dark:border-gray-800 dark:text-white"
              >
                Products
              </button>

              <button
                onClick={() => goToSection('categories')}
                className="border-b border-gray-100 py-4 text-left text-lg font-semibold tracking-tight text-gray-900 dark:border-gray-800 dark:text-white"
              >
                Categories
              </button>

              {user ? (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false)
                      navigate('/profile')
                    }}
                    className="border-b border-gray-100 py-4 text-left text-lg font-semibold text-gray-900 dark:border-gray-800 dark:text-white"
                  >
                    My Account
                  </button>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onLogout()
                    }}
                    className="py-4 text-left text-lg font-semibold text-red-600 dark:text-red-400"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-3 pt-6">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-full border border-gray-300 py-3 text-center text-sm font-semibold text-gray-900 transition hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800"
                  >
                    Sign In
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-full bg-gray-900 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-600 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  )
}

export default Navbar
