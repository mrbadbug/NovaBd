import { useEffect, useState } from "react"
import { getAllOrders, updateOrderStatus } from "../services/orderService"

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getAllOrders()
        setOrders(data)
      } catch (err) {
        setError(err.response?.data?.message || "Could not load orders.")
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [])

  async function handleStatusChange(orderId, status) {
    setUpdatingId(orderId)
    setError("")

    try {
      const result = await updateOrderStatus(orderId, status)

      setOrders(currentOrders =>
        currentOrders.map(order =>
          order.id === orderId
            ? { ...order, status: result.order.status }
            : order
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update order status."
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return <p className="text-gray-500">Loading orders...</p>
  }

  return (
    <section>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Order Management
        </h1>
        <p className="text-gray-500 mt-2">
          View customer orders and manage their status.
        </p>
      </div>

      {error && (
        <p className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </p>
      )}

      <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Total Orders</p>
        <p className="mt-1 text-3xl font-bold">{orders.length}</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold">No orders yet</h2>
          <p className="mt-2 text-gray-500">
            Customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map(order => (
            <article
              key={order.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                <div>
                  <h2 className="text-lg font-bold">
                    Order #{order.id}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm text-gray-500">Order Total</p>
                  <p className="text-xl font-bold">
                    ${Number(order.totalAmount).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid gap-5 py-5 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 font-semibold">Customer</h3>
                  <p>{order.user?.name}</p>
                  <p className="text-sm text-gray-500">
                    {order.user?.email}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 font-semibold">Shipping Details</h3>
                  <p>{order.shippingName}</p>
                  <p className="text-sm text-gray-500">
                    {order.shippingEmail}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.shippingPhone}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.shippingAddress}
                  </p>
                </div>
              </div>

              <div className="border-t py-5">
                <h3 className="mb-3 font-semibold">Ordered Products</h3>

                <div className="space-y-3">
                  {order.items.map(item => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <span>
                        {item.product?.name || "Product"} × {item.quantity}
                      </span>
                      <span className="font-medium">
                        ${(
                          Number(item.price) * item.quantity
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                <div>
                  <label
                    htmlFor={`status-${order.id}`}
                    className="mb-2 block text-sm font-semibold"
                  >
                    Order Status
                  </label>

                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={event =>
                      handleStatusChange(order.id, event.target.value)
                    }
                    className="rounded-lg border border-gray-300 px-4 py-2"
                  >
                    {[
                      "PENDING",
                      "PROCESSING",
                      "SHIPPED",
                      "DELIVERED",
                      "CANCELLED",
                    ].map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  {updatingId === order.id && (
                    <p className="mt-1 text-xs text-gray-500">
                      Updating...
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminOrders
