import { Link, useLocation } from 'react-router-dom'

function OrderSuccess() {
  const location = useLocation()
  const orderId = location.state?.orderId

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-5">
      <div className="bg-white rounded-2xl shadow-sm p-10 max-w-lg w-full text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
          ✓
        </div>

        <h1 className="text-3xl font-bold text-gray-900">
          Order Placed!
        </h1>

        <p className="text-gray-500 mt-3">
          Thank you for shopping with NOVA.
          Your order has been successfully recorded.
        </p>

        {orderId && (
          <p className="mt-5 font-semibold">
            Order ID: #{orderId}
          </p>
        )}

        <Link
          to="/orders"
          className="block mt-8 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold"
        >
          View My Orders
        </Link>

        <Link
          to="/"
          className="block mt-4 text-indigo-600 font-medium"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

export default OrderSuccess
