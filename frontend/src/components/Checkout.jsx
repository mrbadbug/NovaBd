import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createOrder } from '../services/orderService'

function Checkout({ cart, user, onOrderSuccess }) {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    shippingName: user?.name || '',
    shippingEmail: user?.email || '',
    shippingPhone: '',
    shippingAddress: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  )

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (cart.length === 0) {
      setError('Your cart is empty.')
      return
    }

    try {
      setLoading(true)

      const orderData = {
        ...form,
        items: cart.map(item => ({
          productId: Number(item.id),
          quantity: Number(item.quantity),
        })),
      }

      const response = await createOrder(orderData)

      onOrderSuccess()
      navigate('/order-success', {
        state: { orderId: response.order.id },
      })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not place your order.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <h1 className="text-2xl font-bold">Please log in first</h1>
        <Link to="/login" className="text-indigo-600 mt-4 inline-block">
          Go to Login
        </Link>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Link to="/" className="text-indigo-600 mt-4 inline-block">
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-12">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      {error && (
        <p className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow-sm space-y-5"
        >
          <h2 className="text-xl font-bold">Shipping Information</h2>

          {[
            { name: 'shippingName', label: 'Full Name' },
            { name: 'shippingEmail', label: 'Email', type: 'email' },
            { name: 'shippingPhone', label: 'Phone Number' },
          ].map(field => (
            <div key={field.name}>
              <label className="block text-sm font-medium mb-2">
                {field.label}
              </label>
              <input
                name={field.name}
                type={field.type || 'text'}
                value={form[field.name]}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
                required
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium mb-2">
              Shipping Address
            </label>
            <textarea
              name="shippingAddress"
              value={form.shippingAddress}
              onChange={handleChange}
              rows="4"
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white p-3 rounded-lg font-semibold"
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>

        <div className="bg-white p-6 rounded-2xl shadow-sm h-fit">
          <h2 className="text-xl font-bold mb-6">Order Summary</h2>

          {cart.map(item => (
            <div
              key={item.id}
              className="flex justify-between gap-4 py-3 border-b"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-500">
                  Quantity: {item.quantity}
                </p>
              </div>
              <p className="font-semibold">
                ${(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}

          <div className="flex justify-between mt-6 text-xl font-bold">
            <span>Total</span>
            <span>${total.toLocaleString()}</span>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Payment is currently simulated. No real payment will be collected.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Checkout
