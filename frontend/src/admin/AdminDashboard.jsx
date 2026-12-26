import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../services/productService'
import { getAllOrders } from '../services/orderService'

const currencyFormat = value =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })

const numberFormat = value =>
  Number(value || 0).toLocaleString()

const formatDate = value => {
  if (!value) return '—'

  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const statusStyles = {
  PENDING: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  PROCESSING: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  SHIPPED: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400',
  DELIVERED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  CANCELLED: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
}

function AdminDashboard() {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const [productData, orderData] = await Promise.all([
          getProducts(),
          getAllOrders(),
        ])

        setProducts(Array.isArray(productData) ? productData : [])
        setOrders(Array.isArray(orderData) ? orderData : [])
      } catch (error) {
        console.error('Dashboard error:', error)
        setError('Could not load dashboard statistics. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const analytics = useMemo(() => {
    const validOrders = orders.filter(
      order => order.status !== 'CANCELLED'
    )

    const revenue = validOrders.reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    )

    const averageOrderValue = validOrders.length
      ? revenue / validOrders.length
      : 0

    const customers = new Set(
      orders.map(order => order.userId).filter(Boolean)
    ).size

    const statuses = [
      { name: 'Pending', key: 'PENDING', color: 'bg-amber-500' },
      { name: 'Processing', key: 'PROCESSING', color: 'bg-blue-500' },
      { name: 'Shipped', key: 'SHIPPED', color: 'bg-violet-500' },
      { name: 'Delivered', key: 'DELIVERED', color: 'bg-emerald-500' },
      { name: 'Cancelled', key: 'CANCELLED', color: 'bg-red-500' },
    ].map(status => ({
      ...status,
      count: orders.filter(order => order.status === status.key).length,
    }))

    const categoryCounts = products.reduce((result, product) => {
      const category = product.category?.name || 'Uncategorized'
      result[category] = (result[category] || 0) + 1
      return result
    }, {})

    const categories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])

    const productSales = {}

    validOrders.forEach(order => {
      ;(order.items || []).forEach(item => {
        const id = item.productId || item.product?.id
        if (!id) return

        if (!productSales[id]) {
          productSales[id] = {
            id,
            name: item.product?.name || 'Unknown product',
            quantity: 0,
            revenue: 0,
          }
        }

        const quantity = Number(item.quantity || 0)
        const price = Number(item.price || 0)

        productSales[id].quantity += quantity
        productSales[id].revenue += price * quantity
      })
    })

    const bestSellingProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)

    const now = new Date()

    const salesByDay = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now)
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - (6 - index))

      return {
        date,
        label: date.toLocaleDateString(undefined, {
          weekday: 'short',
        }),
        revenue: 0,
        orders: 0,
      }
    })

    validOrders.forEach(order => {
      const orderDate = new Date(order.createdAt)
      if (Number.isNaN(orderDate.getTime())) return

      const day = salesByDay.find(item =>
        item.date.toDateString() === orderDate.toDateString()
      )

      if (day) {
        day.revenue += Number(order.totalAmount || 0)
        day.orders += 1
      }
    })

    const maxDailyRevenue = Math.max(
      ...salesByDay.map(day => day.revenue),
      0
    )

    const totalItemsSold = bestSellingProducts.reduce(
      (total, product) => total + product.quantity,
      0
    )

    return {
      revenue,
      averageOrderValue,
      customers,
      validOrders,
      statuses,
      categories,
      bestSellingProducts,
      salesByDay,
      maxDailyRevenue,
      totalItemsSold,
    }
  }, [products, orders])

  const stats = [
    {
      title: 'Total Revenue',
      value: currencyFormat(analytics.revenue),
      description: 'Excluding cancelled orders',
      icon: '↗',
      color: 'from-indigo-500 to-blue-500',
    },
    {
      title: 'Total Orders',
      value: numberFormat(orders.length),
      description: 'All orders received',
      icon: '▤',
      color: 'from-violet-500 to-purple-500',
    },
    {
      title: 'Total Products',
      value: numberFormat(products.length),
      description: 'Products in your catalog',
      icon: '▦',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Total Customers',
      value: numberFormat(analytics.customers),
      description: 'Customers who placed orders',
      icon: '♙',
      color: 'from-emerald-500 to-teal-500',
    },
  ]

  const categoryColors = [
    'bg-indigo-500',
    'bg-blue-500',
    'bg-violet-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-pink-500',
  ]

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Preparing your NOVA analytics...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-indigo-500 mb-3">
            NOVA / Analytics
          </p>

          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-gray-950 dark:text-white">
            Dashboard Overview<span className="text-indigo-500">.</span>
          </h1>

          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Understand your store performance at a glance.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full px-4 py-2.5 bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm w-fit">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
            Store data loaded
          </span>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-2xl border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 p-5 text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* MAIN STAT CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(stat => (
          <div
            key={stat.title}
            className="relative overflow-hidden rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color}`} />

            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {stat.title}
                </p>

                <h2 className="text-3xl font-semibold tracking-tight mt-4 text-gray-950 dark:text-white tabular-nums break-all">
                  {stat.value}
                </h2>

                <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
                  {stat.description}
                </p>
              </div>

              <div className={`w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br ${stat.color} text-white flex items-center justify-center text-xl shadow-lg`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* REVENUE SUMMARY */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[1.75rem] bg-gradient-to-br from-[#171b32] via-[#252d55] to-[#111827] text-white p-7 md:p-8 shadow-xl">
          <p className="text-indigo-200 text-xs uppercase tracking-[0.2em] font-semibold">
            Net order revenue
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold mt-4 break-all">
            {currencyFormat(analytics.revenue)}
          </h2>

          <p className="text-gray-300 text-sm mt-3">
            Revenue from all non-cancelled orders.
          </p>
        </div>

        <div className="rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-7 md:p-8 shadow-sm">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Average order value
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold mt-4 text-gray-950 dark:text-white break-all">
            {currencyFormat(analytics.averageOrderValue)}
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
            Average value per non-cancelled order.
          </p>
        </div>
      </section>

      {/* SALES CHART */}
      <section className="rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xl font-semibold text-gray-950 dark:text-white">
              Sales Performance
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Daily revenue over the last 7 days
            </p>
          </div>

          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Last 7 days
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Revenue during this period
          </p>
          <p className="text-2xl font-semibold text-gray-950 dark:text-white mt-1">
            {currencyFormat(
              analytics.salesByDay.reduce((sum, day) => sum + day.revenue, 0)
            )}
          </p>
        </div>

        <div className="h-56 flex items-end gap-2 sm:gap-4 border-b border-gray-100 dark:border-white/10 pb-2">
          {analytics.salesByDay.map(day => {
            const height = analytics.maxDailyRevenue
              ? (day.revenue / analytics.maxDailyRevenue) * 100
              : 0

            return (
              <div
                key={day.date.toISOString()}
                className="flex-1 h-full flex flex-col justify-end items-center gap-3 min-w-0"
              >
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    title={`${formatDate(day.date)}: ${currencyFormat(day.revenue)}`}
                    className="w-full max-w-12 rounded-t-xl bg-gradient-to-t from-indigo-600 to-blue-400 hover:from-violet-600 hover:to-indigo-400 transition-all duration-500"
                    style={{
                      height: `${height > 0 ? Math.max(height, 4) : 0}%`,
                    }}
                  />
                </div>

                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {day.label}
                </span>
              </div>
            )
          })}
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
          Cancelled orders are excluded. Days without sales appear as zero.
        </p>
      </section>

      {/* ORDER STATUS */}
      <section className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-6 md:p-8 shadow-sm">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-950 dark:text-white">
              Order Analytics
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Breakdown by current order status
            </p>
          </div>

          <div className="space-y-6">
            {analytics.statuses.map(status => {
              const percentage = orders.length
                ? (status.count / orders.length) * 100
                : 0

              return (
                <div key={status.key}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {status.name}
                    </span>

                    <span className="text-sm font-semibold text-gray-950 dark:text-white tabular-nums">
                      {status.count}
                      <span className="text-xs text-gray-400 ml-2">
                        {percentage.toFixed(0)}%
                      </span>
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${status.color} transition-all duration-700`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/10 flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              All orders
            </span>
            <span className="text-2xl font-semibold text-gray-950 dark:text-white">
              {numberFormat(orders.length)}
            </span>
          </div>
        </div>

        {/* ORDER HIGHLIGHTS */}
        <div className="xl:col-span-2 rounded-[1.75rem] bg-gray-50 dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-7 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Store activity
          </p>

          <h2 className="text-2xl font-semibold text-gray-950 dark:text-white mt-4">
            Order highlights.
          </h2>

          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 pb-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Active orders
              </span>
              <span className="text-xl font-semibold text-gray-950 dark:text-white">
                {orders.filter(order =>
                  ['PENDING', 'PROCESSING', 'SHIPPED'].includes(order.status)
                ).length}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 pb-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Delivered orders
              </span>
              <span className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
                {orders.filter(order => order.status === 'DELIVERED').length}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Cancelled orders
              </span>
              <span className="text-xl font-semibold text-red-500">
                {orders.filter(order => order.status === 'CANCELLED').length}
              </span>
            </div>
          </div>

          <Link
            to="/admin/orders"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:gap-3 transition-all"
          >
            Manage orders <span>→</span>
          </Link>
        </div>
      </section>

      {/* BEST SELLING PRODUCTS */}
      <section className="rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <h2 className="text-xl font-semibold text-gray-950 dark:text-white">
              Best-Selling Products
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Ranked by quantity sold in non-cancelled orders
            </p>
          </div>

          <Link
            to="/admin/products"
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400"
          >
            View products →
          </Link>
        </div>

        {analytics.bestSellingProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[420px]">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-gray-100 dark:border-white/10">
                  <th className="pb-4 font-semibold">Product</th>
                  <th className="pb-4 font-semibold text-right">Units sold</th>
                  <th className="pb-4 font-semibold text-right">Sales value</th>
                </tr>
              </thead>

              <tbody>
                {analytics.bestSellingProducts.map((product, index) => (
                  <tr
                    key={product.id}
                    className="border-b border-gray-50 dark:border-white/5 last:border-0"
                  >
                    <td className="py-5">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </span>
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="py-5 text-sm text-right font-semibold text-gray-800 dark:text-gray-200">
                      {numberFormat(product.quantity)}
                    </td>

                    <td className="py-5 text-sm text-right font-semibold text-gray-800 dark:text-gray-200">
                      {currencyFormat(product.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            No product sales data available yet.
          </p>
        )}
      </section>

      {/* PRODUCT CATEGORIES */}
      <section className="rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-6 md:p-8 shadow-sm">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-950 dark:text-white">
            Product Categories
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Distribution of products in your catalog
          </p>
        </div>

        {analytics.categories.length > 0 ? (
          <div className="space-y-6">
            <div className="flex h-4 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              {analytics.categories.map(([name, count], index) => (
                <div
                  key={name}
                  className={`${categoryColors[index % categoryColors.length]} transition-all duration-700`}
                  style={{
                    width: `${products.length ? (count / products.length) * 100 : 0}%`,
                  }}
                  title={`${name}: ${count}`}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {analytics.categories.map(([name, count], index) => (
                <div key={name} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-3 h-3 rounded-full shrink-0 ${categoryColors[index % categoryColors.length]}`} />
                    <span className="text-sm text-gray-600 dark:text-gray-300 truncate">
                      {name}
                    </span>
                  </div>

                  <span className="text-sm font-semibold text-gray-950 dark:text-white">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            No product categories available yet.
          </p>
        )}
      </section>

      {/* RECENT ORDERS */}
      <section className="rounded-[1.75rem] bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-6 md:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-7">
          <div>
            <h2 className="text-xl font-semibold text-gray-950 dark:text-white">
              Recent Orders
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Your latest customer orders
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400"
          >
            View all →
          </Link>
        </div>

        {orders.length > 0 ? (
          <div className="space-y-3">
            {orders.slice(0, 5).map(order => (
              <div
                key={order.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-gray-50 dark:bg-white/[0.03] p-4"
              >
                <div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">
                    Order #{order.id}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {order.user?.name || order.shippingName || 'Customer'} · {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {currencyFormat(order.totalAmount)}
                  </span>

                  <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status || 'UNKNOWN'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            No orders have been received yet.
          </p>
        )}
      </section>

      {/* QUICK LINKS */}
      <section className="rounded-[1.75rem] bg-gray-100 dark:bg-white/[0.04] border border-gray-200/70 dark:border-white/10 p-6 md:p-8">
        <h2 className="text-lg font-semibold text-gray-950 dark:text-white">
          Manage your store
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-6">
          Access your NOVA administration tools.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['Products', 'Manage your inventory', '/admin/products'],
            ['Categories', 'Organize collections', '/admin/categories'],
            ['Orders', 'Review customer orders', '/admin/orders'],
            ['Customers', 'View your customers', '/admin/customers'],
          ].map(([title, description, path]) => (
            <Link
              key={title}
              to={path}
              className="rounded-2xl bg-white dark:bg-[#111827] border border-gray-200/70 dark:border-white/10 p-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
            >
              <p className="font-semibold text-gray-900 dark:text-white">
                {title} <span className="text-indigo-500">↗</span>
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {description}
              </p>
            </Link>
          ))}
        </div>
      </section>

    </div>
  )
}

export default AdminDashboard
