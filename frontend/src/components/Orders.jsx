
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../services/orderService'

const steps = [
  { id: 'PENDING', label: 'Order Placed', icon: '✓', description: 'We received your order.' },
  { id: 'PROCESSING', label: 'Processing', icon: '◷', description: 'Your order is being prepared.' },
  { id: 'SHIPPED', label: 'On the Way', icon: '↗', description: 'Your package is on its way.' },
  { id: 'DELIVERED', label: 'Delivered', icon: '✓', description: 'Your order has arrived.' },
]

const statusStyles = {
  PENDING: {
    color: 'text-amber-700 dark:text-amber-300',
    background: 'bg-amber-100 dark:bg-amber-400/10',
    dot: 'bg-amber-500',
  },
  PROCESSING: {
    color: 'text-blue-700 dark:text-blue-300',
    background: 'bg-blue-100 dark:bg-blue-400/10',
    dot: 'bg-blue-500',
  },
  SHIPPED: {
    color: 'text-violet-700 dark:text-violet-300',
    background: 'bg-violet-100 dark:bg-violet-400/10',
    dot: 'bg-violet-500',
  },
  DELIVERED: {
    color: 'text-emerald-700 dark:text-emerald-300',
    background: 'bg-emerald-100 dark:bg-emerald-400/10',
    dot: 'bg-emerald-500',
  },
  CANCELLED: {
    color: 'text-red-700 dark:text-red-300',
    background: 'bg-red-100 dark:bg-red-400/10',
    dot: 'bg-red-500',
  },
}

function formatPrice(value) {
  return `৳${Number(value || 0).toLocaleString('en-BD')}`
}

function StatusBadge({ status }) {
  const style = statusStyles[status] || statusStyles.PENDING

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide ${style.background} ${style.color}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot} ${status === 'PROCESSING' || status === 'SHIPPED' ? 'animate-pulse' : ''}`} />
      {status}
    </span>
  )
}

function OrderTimeline({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/30">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-xl text-red-600 dark:bg-red-900/50 dark:text-red-300">
            !
          </div>
          <div>
            <h3 className="font-bold text-red-700 dark:text-red-300">
              Order Cancelled
            </h3>
            <p className="mt-1 text-sm text-red-600/80 dark:text-red-300/70">
              This order is no longer being processed.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const currentIndex = Math.max(0, steps.findIndex(step => step.id === status))

  return (
    <div className="mt-8 rounded-3xl border border-gray-200/70 bg-gray-50/80 p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-7">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">
            Delivery journey
          </p>
          <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
            Track your order
          </h3>
        </div>
        <span className="text-xs font-medium text-gray-400">
          {currentIndex + 1} of 4
        </span>
      </div>

      <div className="relative">
        <div className="absolute left-5 top-5 h-[calc(100%-40px)] w-0.5 bg-gray-200 dark:bg-gray-700 sm:left-6" />

        <div
          className="absolute left-5 top-5 w-0.5 bg-indigo-500 transition-all duration-1000 ease-in-out sm:left-6"
          style={{
            height: `${(currentIndex / (steps.length - 1)) * 100}%`,
          }}
        />

        <div className="relative space-y-7">
          {steps.map((step, index) => {
            const completed = index <= currentIndex
            const active = index === currentIndex

            return (
              <div
                key={step.id}
                className="flex items-start gap-4 sm:gap-5"
              >
                <div
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 text-sm font-bold transition-all duration-700 sm:h-12 sm:w-12 ${
                    completed
                      ? 'border-indigo-100 bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 dark:border-indigo-400/20'
                      : 'border-gray-100 bg-white text-gray-400 dark:border-gray-700 dark:bg-gray-800'
                  } ${active ? 'scale-110 ring-4 ring-indigo-500/10' : ''}`}
                >
                  {step.icon}
                </div>

                <div className="flex-1 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4
                      className={`font-bold ${
                        completed
                          ? 'text-gray-900 dark:text-white'
                          : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {step.label}
                    </h4>

                    {active && (
                      <span className="animate-pulse rounded-full bg-indigo-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300">
                        Current
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function OrderCard({ order, index }) {
  return (
    <article
      className="group overflow-hidden rounded-[28px] border border-gray-200/80 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-950/5 dark:border-white/10 dark:bg-gray-900 dark:hover:shadow-black/30"
      style={{
        animation: 'novaEnter 650ms ease both',
        animationDelay: `${index * 100}ms`,
      }}
    >
      <div className="bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 dark:from-indigo-950/40 dark:via-gray-900 dark:to-violet-950/30 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-500">
              NOVA ORDER
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-gray-950 dark:text-white">
              #{order.id}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>

          <StatusBadge status={order.status} />
        </div>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Total order value
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-gray-950 dark:text-white">
              {formatPrice(order.totalAmount)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {order.items?.length || 0} product(s)
            </p>
            <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              NOVA Store
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <OrderTimeline status={order.status} />

        <div className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 dark:text-white">
              Your items
            </h3>
            <span className="text-xs text-gray-400">
              {order.items?.length || 0} items
            </span>
          </div>

          <div className="space-y-4">
            {order.items?.map(item => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 p-3 transition-colors hover:bg-gray-50 dark:border-white/5 dark:hover:bg-white/[0.03]"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                  {item.product?.image ? (
                    <img
                      src={item.product.image}
                      alt={item.product.name || 'Product'}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                  ) : (
                    <span className="text-2xl text-gray-400">◇</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-gray-900 dark:text-white">
                    {item.product?.name || 'Product'}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-bold text-gray-900 dark:text-white">
                  {formatPrice(Number(item.price) * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {order.shippingAddress && (
          <div className="mt-6 rounded-2xl bg-gray-50 p-4 dark:bg-white/[0.03]">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
              Delivery address
            </p>
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              {order.shippingAddress}
            </p>
          </div>
        )}
      </div>
    </article>
  )
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  async function loadOrders(isRefresh = false) {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const data = await getMyOrders()
      setOrders(data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not load your orders.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const activeOrders = orders.filter(
    order => !['DELIVERED', 'CANCELLED'].includes(order.status)
  ).length

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-10 dark:bg-[#090b12] sm:px-6 lg:px-8">
      <style>{`
        @keyframes novaEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-1.5 dark:border-indigo-400/20 dark:bg-gray-900">
              <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">
                NOVA Personal Tracking
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-5xl">
              My Orders<span className="text-indigo-600">.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-gray-500 dark:text-gray-400 sm:text-base">
              Everything you ordered, beautifully organized in one place.
            </p>
          </div>

          <button
            onClick={() => loadOrders(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50 dark:border-white/10 dark:bg-gray-900 dark:text-gray-200"
          >
            <span className={refreshing ? 'animate-spin' : ''}>↻</span>
            {refreshing ? 'Refreshing...' : 'Refresh orders'}
          </button>
        </header>

        {!loading && !error && orders.length > 0 && (
          <div
            className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3"
            style={{ animation: 'novaEnter 500ms ease both' }}
          >
            <div className="rounded-3xl border border-gray-200/70 bg-white p-5 dark:border-white/10 dark:bg-gray-900">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Total orders
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">
                {orders.length}
              </p>
            </div>

            <div className="rounded-3xl border border-gray-200/70 bg-white p-5 dark:border-white/10 dark:bg-gray-900">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                In progress
              </p>
              <p className="mt-2 text-3xl font-bold text-indigo-600">
                {activeOrders}
              </p>
            </div>

            <div className="col-span-2 rounded-3xl border border-gray-200/70 bg-white p-5 dark:border-white/10 dark:bg-gray-900 sm:col-span-1">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Delivered
              </p>
              <p className="mt-2 text-3xl font-bold text-emerald-600">
                {orders.filter(order => order.status === 'DELIVERED').length}
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-5">
            {[1, 2].map(item => (
              <div
                key={item}
                className="animate-pulse rounded-[28px] border border-gray-200 bg-white p-7 dark:border-white/10 dark:bg-gray-900"
              >
                <div className="h-5 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="mt-4 h-8 w-48 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="mt-8 h-24 rounded-2xl bg-gray-100 dark:bg-gray-800" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-white p-10 text-center dark:border-red-900/50 dark:bg-gray-900">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              onClick={() => loadOrders()}
              className="mt-5 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-[32px] border border-gray-200 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-gray-900">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-4xl text-indigo-600 dark:bg-indigo-400/10">
              ◇
            </div>
            <h2 className="mt-6 text-2xl font-bold text-gray-950 dark:text-white">
              Nothing here yet.
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
              Your next favorite find is waiting. Explore the NOVA collection.
            </p>
            <Link
              to="/"
              className="mt-7 inline-flex rounded-full bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-1 hover:bg-indigo-700"
            >
              Explore NOVA
            </Link>
          </div>
        ) : (
          <div className="space-y-7">
            {orders.map((order, index) => (
              <OrderCard
                key={order.id}
                order={order}
                index={index}
              />
            ))}
          </div>
        )}

        <footer className="mt-12 pb-5 text-center">
          <p className="text-xs font-medium tracking-wide text-gray-400">
            NOVA · A better way to shop.
          </p>
        </footer>
      </div>
    </main>
  )
}

export default Orders
