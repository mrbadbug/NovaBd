
import { useEffect, useState } from 'react'
import { getAllCustomers } from '../services/customerService'

function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search and filter states
  const [search, setSearch] = useState('')
  const [orderFilter, setOrderFilter] = useState('ALL')

  // Load customers from backend
  useEffect(() => {
    async function loadCustomers() {
      try {
        const data = await getAllCustomers()
        setCustomers(data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Could not load customers.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadCustomers()
  }, [])

  // Calculate total spending
  const totalSpent = customers.reduce(
    (total, customer) =>
      total + Number(customer.totalSpent || 0),
    0
  )

  // Search and filter customers
  const filteredCustomers = customers.filter(customer => {
    const searchText = search.trim().toLowerCase()

    const searchMatch =
      customer.name.toLowerCase().includes(searchText) ||
      customer.email.toLowerCase().includes(searchText)

    const orderMatch =
      orderFilter === 'ALL' ||
      (orderFilter === 'WITH_ORDERS' && customer.orderCount > 0) ||
      (orderFilter === 'WITHOUT_ORDERS' && customer.orderCount === 0)

    return searchMatch && orderMatch
  })

  if (loading) {
    return (
      <p className="text-gray-500">
        Loading customers...
      </p>
    )
  }

  return (
    <section>
      {/* Page Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Customer Management
        </h1>

        <p className="mt-2 text-gray-500">
          View registered customers and their order activity.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <p className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </p>
      )}

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Customers
          </p>

          <p className="mt-2 text-3xl font-bold">
            {customers.length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Combined Customer Spending
          </p>

          <p className="mt-2 text-3xl font-bold">
            ${totalSpent.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row">
        <input
          type="search"
          placeholder="Search customers by name or email..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        <select
          value={orderFilter}
          onChange={event => setOrderFilter(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
        >
          <option value="ALL">All Customers</option>
          <option value="WITH_ORDERS">With Orders</option>
          <option value="WITHOUT_ORDERS">Without Orders</option>
        </select>
      </div>

      {/* Matching Customer Count */}
      <p className="mb-3 text-sm text-gray-500">
        Showing {filteredCustomers.length} of {customers.length} customers
      </p>

      {/* Customer Table */}
      {filteredCustomers.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold">
            {customers.length === 0
              ? 'No customers yet'
              : 'No matching customers found'}
          </h2>

          <p className="mt-2 text-gray-500">
            {customers.length === 0
              ? 'Registered customer accounts will appear here.'
              : 'Try changing your search or filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="p-4 text-sm font-semibold">
                  Customer
                </th>

                <th className="p-4 text-sm font-semibold">
                  Email
                </th>

                <th className="p-4 text-sm font-semibold">
                  Joined
                </th>

                <th className="p-4 text-sm font-semibold">
                  Orders
                </th>

                <th className="p-4 text-sm font-semibold">
                  Total Spent
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map(customer => (
                <tr
                  key={customer.id}
                  className="border-b last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 font-medium">
                    {customer.name}
                  </td>

                  <td className="p-4 text-gray-600">
                    {customer.email}
                  </td>

                  <td className="p-4 text-gray-600">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    {customer.orderCount}
                  </td>

                  <td className="p-4 font-medium">
                    ${Number(customer.totalSpent || 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default AdminCustomers
