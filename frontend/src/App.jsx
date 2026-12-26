import { useEffect, useState } from 'react'
import {Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProductCard from './components/ProductCard'
import ProductDetails from './components/ProductDetails'
import Cart from './components/Cart'
import Register from './components/Register'
import Login from './components/Login'
import Profile from './components/Profile'
import Checkout from './components/Checkout'
import OrderSuccess from './components/OrderSuccess'
import Orders from './components/Orders'
import AdminOrders from './admin/AdminOrders'
import AdminCustomers from './admin/AdminCustomers'
import AdminLayout from './admin/AdminLayout'
import AdminDashboard from './admin/AdminDashboard'
import AdminProducts from './admin/AdminProducts'
import AdminCategories from './admin/AdminCategories'

import { getProducts } from './services/productService'

import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
} from './services/authService'

// HOME PAGE
function Home({ products, onAddToCart }) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const categories = [
    'All',
    ...new Set(
      products
        .map(product => product.category?.name)
        .filter(Boolean)
    ),
  ]

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category?.name === selectedCategory

    return matchesSearch && matchesCategory
  })

  return (
    <main className="overflow-hidden">

      <style>{`
        @keyframes nova-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-14px); }
        }

        @keyframes nova-appear {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes nova-glow {
          0%, 100% { opacity: .35; }
          50% { opacity: .65; }
        }

        .nova-appear {
          animation: nova-appear .8s ease both;
        }

        .nova-appear-delay {
          animation: nova-appear 1s .2s ease both;
        }

        .nova-float {
          animation: nova-float 5s ease-in-out infinite;
        }

        .nova-glow {
          animation: nova-glow 5s ease-in-out infinite;
        }

        .nova-glass {
          background: rgba(255,255,255,.08);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255,255,255,.14);
        }

        html.dark .nova-section {
          background: #080b14;
        }

        html:not(.dark) .nova-section {
          background: #f8fafc;
        }

        @media (prefers-reduced-motion: reduce) {
          .nova-appear,
          .nova-appear-delay,
          .nova-float,
          .nova-glow {
            animation: none;
          }
        }
      `}</style>

      {/* HERO SECTION */}
      <section className="relative min-h-[600px] md:min-h-[690px] bg-[#080b14] text-white overflow-hidden">

        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85"
            alt="Modern retail shopping collection"
            className="w-full h-full object-cover opacity-40"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#080b14] via-[#080b14]/85 to-[#080b14]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080b14] via-transparent to-[#080b14]/20" />
        </div>

        <div className="absolute -top-32 -right-20 w-96 h-96 bg-indigo-600/30 blur-[120px] rounded-full nova-glow" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-blue-500/20 blur-[100px] rounded-full" />

        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32 min-h-[600px] md:min-h-[690px] flex items-center">

          <div className="max-w-3xl nova-appear">

            <div className="inline-flex items-center gap-2 nova-glass rounded-full px-4 py-2 text-sm text-gray-200 mb-8">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              Welcome to NovaBd
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-8xl font-semibold tracking-tight leading-[1.05]">
              Discover
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-blue-300 to-white">
                something new.
              </span>
            </h1>

            <p className="text-gray-300 text-lg md:text-xl mt-8 max-w-xl leading-relaxed">
              Thoughtfully selected products. Beautiful everyday essentials.
              A better way to discover what you love.
            </p>

            <div className="flex flex-wrap gap-4 mt-10">

              <a
                href="#products"
                className="inline-flex items-center gap-3 bg-white text-gray-950 px-8 py-4 rounded-full font-semibold hover:bg-indigo-100 hover:scale-105 transition-all duration-300 shadow-xl"
              >
                Explore Collection
                <span>↗</span>
              </a>

              <a
                href="#categories"
                className="inline-flex items-center gap-2 nova-glass px-8 py-4 rounded-full font-medium hover:bg-white/15 transition-all duration-300"
              >
                Discover Categories
              </a>

            </div>

            <div className="flex flex-wrap gap-8 mt-16 text-sm text-gray-300">

              <div>
                <p className="text-white text-2xl font-semibold">NovaBd.</p>
                <p className="mt-1">A fresh shopping experience</p>
              </div>

              <div className="w-px bg-white/20" />

              <div>
                <p className="text-white text-2xl font-semibold">Explore</p>
                <p className="mt-1">Products you'll love</p>
              </div>

            </div>
          </div>

          <div className="hidden lg:block absolute right-12 bottom-24 nova-float">
            <div className="nova-glass rounded-3xl p-5 w-64 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-xl">
                  ✦
                </div>
                <div>
                  <p className="font-semibold">The NovaBd</p>
                  <p className="text-xs text-gray-300">Curated discoveries</p>
                </div>
              </div>
              <p className="text-sm text-gray-300 mt-4 leading-relaxed">
                Find something special in every collection.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0c101b]">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 sm:grid-cols-3 gap-8">

          {[
            {
              icon: '✧',
              title: 'Thoughtful Selection',
              description: 'Products selected with care.',
            },
            {
              icon: '⌁',
              title: 'Easy Shopping',
              description: 'A simple and convenient experience.',
            },
            {
              icon: '♡',
              title: 'Customer Care',
              description: 'Here to help with your shopping journey.',
            },
          ].map(item => (
            <div key={item.title} className="flex items-center gap-4">
              <div className="w-12 h-12 shrink-0 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-2xl">
                {item.icon}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {item.description}
                </p>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section id="categories" className="nova-section py-20 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <p className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold uppercase tracking-[0.2em]">
                Find your style
              </p>

              <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 dark:text-white mt-3">
                Explore categories.
              </h2>

              <p className="text-gray-500 dark:text-gray-400 mt-3">
                Discover collections made for everyday life.
              </p>
            </div>

            <span className="text-sm text-gray-400">
              {categories.length - 1} categories
            </span>
          </div>

          <div className="flex flex-wrap gap-3 mt-9">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full text-sm font-medium border transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-gray-950 dark:bg-white text-white dark:text-gray-950 border-gray-950 dark:border-white shadow-lg'
                    : 'bg-white dark:bg-[#111827] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section id="products" className="py-20 bg-white dark:bg-[#0c101b] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">

            <div>
              <p className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold uppercase tracking-[0.2em]">
                The collection
              </p>

              <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 dark:text-white mt-3">
                Featured products.
              </h2>

              <p className="text-gray-500 dark:text-gray-400 mt-3">
                Take a look at what's waiting for you.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                ⌕
              </span>

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={event => setSearch(event.target.value)}
                className="w-full rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white pl-11 pr-5 py-4 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>

          </div>

          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {filteredProducts.length} products
            </p>

            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Clear search
              </button>
            )}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
              {filteredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="nova-appear"
                  style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
                >
                  <ProductCard
                    product={product}
                    onAddToCart={onAddToCart}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 rounded-3xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
              <div className="text-5xl mb-5">⌕</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                No products found
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Try another search or choose a different category.
              </p>
              <button
                onClick={() => {
                  setSearch('')
                  setSelectedCategory('All')
                }}
                className="mt-6 bg-gray-950 dark:bg-white text-white dark:text-gray-950 px-6 py-3 rounded-full font-medium hover:scale-105 transition"
              >
                View all products
              </button>
            </div>
          )}

        </div>
      </section>

      {/* PROMOTIONAL SECTION */}
      <section className="py-20 nova-section">
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#171b32] via-[#252d55] to-[#111827] p-9 md:p-16 text-white">

            <div className="absolute -right-20 -top-28 w-96 h-96 bg-indigo-400/20 rounded-full blur-[90px]" />
            <div className="absolute -bottom-28 left-1/3 w-80 h-80 bg-blue-400/20 rounded-full blur-[90px]" />

            <div className="relative max-w-2xl">
              <p className="uppercase tracking-[0.25em] text-indigo-200 text-sm font-semibold">
                Your next discovery
              </p>

              <h2 className="text-3xl md:text-5xl font-semibold tracking-tight mt-5 leading-tight">
                Good things are waiting to be discovered.
              </h2>

              <p className="text-gray-300 mt-5 text-lg leading-relaxed">
                Explore the NOVA collection and find something that makes
                everyday life a little more special.
              </p>

              <a
                href="#products"
                className="inline-flex items-center gap-3 bg-white text-gray-950 px-7 py-4 rounded-full font-semibold mt-8 hover:scale-105 transition"
              >
                Start exploring <span>↗</span>
              </a>
            </div>

          </div>
        </div>
      </section>

    </main>
  )
}

// FOOTER
function Footer() {
  return (
    <footer className="bg-[#080b14] text-white">

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 pb-14 border-b border-white/10">

          {/* BRAND */}
          <div>
            <Link to="/" className="text-3xl font-semibold tracking-tight">
              NovaBd<span className="text-indigo-400">.</span>
            </Link>

            <p className="text-gray-400 text-sm leading-7 mt-5 max-w-xs">
              Discover thoughtfully selected products and enjoy a simple,
              modern shopping experience with NovaBd.
            </p>

            <p className="text-gray-500 text-xs mt-6">
              Discover more. Live better.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="font-semibold text-white mb-6">
              Explore
            </h3>

            <div className="flex flex-col gap-4 text-sm text-gray-400">
              <Link to="/" className="hover:text-white transition">Home</Link>
              <Link to="/products" className="hover:text-white transition">All Products</Link>
              <Link to="/cart" className="hover:text-white transition">Shopping Cart</Link>
              <Link to="/orders" className="hover:text-white transition">My Orders</Link>
              <Link to="/profile" className="hover:text-white transition">My Account</Link>
            </div>
          </div>

          {/* CUSTOMER SUPPORT */}
          <div>
            <h3 className="font-semibold text-white mb-6">
              Customer Care
            </h3>

            <div className="flex flex-col gap-4 text-sm text-gray-400">
              <a href="mailto:[YOUR-SHOP-EMAIL]" className="hover:text-white transition">
                Contact Support
              </a>
              <span>Shipping Information</span>
              <span>Returns & Refunds</span>
              <span>Privacy Policy</span>
              <span>Terms & Conditions</span>
            </div>
          </div>

          {/* SHOP INFORMATION */}
          <div>
            <h3 className="font-semibold text-white mb-6">
              Shop Information
            </h3>

            <div className="space-y-5 text-sm">

              <div>
                <p className="text-gray-500 mb-1">Email</p>
                <p className="text-gray-300">monir0000e@gmail.com</p>
              </div>

              <div>
                <p className="text-gray-500 mb-1">Phone</p>
                <p className="text-gray-300">01864034868</p>
              </div>

              <div>
                <p className="text-gray-500 mb-1">Address</p>
                <p className="text-gray-300">20/A, Borobag, Mirpur-2, Dhaka-1216</p>
              </div>

              <div>
                <p className="text-gray-500 mb-1">Opening Hours</p>
                <p className="text-gray-300">24 hours</p>
              </div>

            </div>
          </div>

        </div>

        {/* BOTTOM FOOTER */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-5 pt-8">

          <p className="text-sm text-gray-500 text-center">
            © {new Date().getFullYear()} NovaBd. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            Thank you for shopping with NovaBd.
          </div>

        </div>

      </div>
    </footer>
  )
}

// MAIN APP
function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('nova-theme')

    if (savedTheme === 'dark' || savedTheme === 'light') {
      return savedTheme
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  })

  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      theme === 'dark'
    )

    localStorage.setItem('nova-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme(currentTheme =>
      currentTheme === 'dark' ? 'light' : 'dark'
    )
  }

  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [cart, setCart] = useState([])

  // SCROLL TO SECTION
  useEffect(() => {
    if (location.pathname === '/' && location.state?.scrollTo) {
      const sectionId = location.state.scrollTo

      const timer = setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 100)

      navigate('/', { replace: true, state: null })

      return () => clearTimeout(timer)
    }
  }, [location, navigate])

  // RESTORE LOGIN SESSION
  useEffect(() => {
    async function checkSession() {
      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        console.log(
          'Session check:',
          error.response?.data || error.message
        )
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    }

    checkSession()
  }, [])

  // FETCH PRODUCTS
  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true)
        setError('')

        const data = await getProducts()

        console.log('Products received:', data)

        if (!Array.isArray(data)) {
          throw new Error('Invalid products response from server.')
        }

        setProducts(data)
      } catch (err) {
        console.error('Product loading error:', err)

        setError(
          err.response?.data?.message ||
          err.message ||
          'Could not load products. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  // ADD TO CART
  function addToCart(product, quantity = 1, selectedColor = null) {
    setCart(previousCart => {
      const existingItem = previousCart.find(
        item =>
          item.id === product.id &&
          (item.selectedColor ?? null) === selectedColor
      )

      if (existingItem) {
        return previousCart.map(item =>
          item.id === product.id &&
          (item.selectedColor ?? null) === selectedColor
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }

      return [
        ...previousCart,
        {
          ...product,
          quantity,
          selectedColor,
        },
      ]
    })
  }

  // UPDATE CART QUANTITY
  function updateQuantity(id, selectedColor, quantity) {
    if (quantity < 1) return

    setCart(previousCart =>
      previousCart.map(item =>
        item.id === id &&
        (item.selectedColor ?? null) === selectedColor
          ? { ...item, quantity }
          : item
      )
    )
  }

  // REMOVE FROM CART
  function removeFromCart(id, selectedColor) {
    setCart(previousCart =>
      previousCart.filter(
        item =>
          !(
            item.id === id &&
            (item.selectedColor ?? null) === selectedColor
          )
      )
    )
  }

  // REGISTER
  async function handleRegister(userData) {
    try {
      await registerUser(userData)
      navigate('/login')
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed')
    }
  }

  // LOGIN
  async function handleLogin(credentials) {
    try {
      const response = await loginUser(credentials)
      setUser(response.user)
      navigate('/')
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed')
    }
  }

  // LOGOUT
  async function handleLogout() {
    try {
      await logoutUser()
      setUser(null)
      navigate('/')
    } catch (error) {
      alert(error.response?.data?.message || 'Logout failed')
    }
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  return (
    <div className="app-shell min-h-screen transition-colors duration-300">

      <Navbar
        cartCount={cartCount}
        onOpenCart={() => navigate('/cart')}
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {authLoading || loading ? (
        <main className="text-center py-20">
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Loading NovaBd...
          </p>
        </main>
      ) : error ? (
        <main className="text-center py-20">
          <p className="text-red-600">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 bg-indigo-600 text-white px-6 py-3 rounded-lg"
          >
            Try Again
          </button>
        </main>
      ) : (
        <Routes>

          <Route
            path="/"
            element={
              <Home
                products={products}
                onAddToCart={addToCart}
              />
            }
          />

          <Route
            path="/products"
            element={
              <Home
                products={products}
                onAddToCart={addToCart}
              />
            }
          />

          <Route
            path="/products/:id"
            element={
              <ProductDetails
                products={products}
                onAddToCart={addToCart}
                user={user}
              />
            }
          />

          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                onContinueShopping={() => navigate('/')}
              />
            }
          />

          <Route
            path="/checkout"
            element={
              <Checkout
                cart={cart}
                user={user}
                onOrderSuccess={() => setCart([])}
              />
            }
          />

          <Route
            path="/order-success"
            element={<OrderSuccess />}
          />

          <Route
            path="/orders"
            element={<Orders />}
          />

          <Route
            path="/profile"
            element={
              <Profile
                user={user}
                onUserUpdate={setUser}
              />
            }
          />

          <Route
            path="/register"
            element={
              <Register onRegister={handleRegister} />
            }
          />

          <Route
            path="/login"
            element={
              <Login onLogin={handleLogin} />
            }
          />

          <Route
            path="/admin"
            element={
              user?.role === 'ADMIN' ? (
                <AdminLayout
                  user={user}
                  onLogout={handleLogout}
                />
              ) : (
                <main className="text-center py-20">
                  <h1 className="text-3xl font-bold">
                    Access Denied
                  </h1>

                  <p className="text-gray-500 dark:text-gray-400 mt-3">
                    Administrator access is required.
                  </p>
                </main>
              )
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
          </Route>

          <Route
            path="*"
            element={
              <main className="text-center py-20">
                <h1 className="text-3xl font-bold">
                  404 - Page Not Found
                </h1>

                <button
                  onClick={() => navigate('/')}
                  className="mt-5 bg-indigo-600 text-white px-6 py-3 rounded-lg"
                >
                  Go Home
                </button>
              </main>
            }
          />

        </Routes>
      )}

      <Footer />

    </div>
  )
}

export default App
