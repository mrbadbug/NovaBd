
import { useNavigate } from 'react-router-dom'

function Cart({ cart, onUpdateQuantity, onRemove, onContinueShopping }) {
  const navigate = useNavigate()

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Your Shopping Cart</h1>

        <button
          onClick={onContinueShopping}
          className="text-indigo-600 hover:underline"
        >
          Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <p className="text-5xl">🛒</p>

          <h2 className="text-2xl font-bold mt-5">
            Your cart is empty
          </h2>

          <p className="text-gray-500 mt-2">
            Add some products to get started.
          </p>

          <button
            onClick={onContinueShopping}
            className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-lg"
          >
            Explore Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* CART ITEMS */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div
                key={`${item.id}-${item.selectedColor ?? 'default'}`}
                className="bg-white rounded-xl p-4 flex gap-5 items-center border"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />

                <div className="flex-1">
                  <h3 className="font-bold">{item.name}</h3>

                  <p className="text-gray-500 mt-1">
                    ${Number(item.price).toFixed(2)}
                  </p>

                  {/* SELECTED COLOR */}
                  {item.selectedColor && (
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm text-gray-500">
                        Color:
                      </span>

                      <span className="text-sm font-semibold text-gray-800">
                        {item.selectedColor}
                      </span>
                    </div>
                  )}

                  {/* QUANTITY CONTROLS */}
                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          item.selectedColor ?? null,
                          item.quantity - 1
                        )
                      }
                      disabled={item.quantity <= 1}
                      className="border rounded px-3 py-1 disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="font-medium">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          item.selectedColor ?? null,
                          item.quantity + 1
                        )
                      }
                      className="border rounded px-3 py-1"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* PRICE AND REMOVE */}
                <div className="text-right">
                  <p className="font-bold">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </p>

                  <button
                    onClick={() =>
                      onRemove(item.id, item.selectedColor ?? null)
                    }
                    className="text-red-500 text-sm mt-3 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ORDER SUMMARY */}
          <aside className="bg-white rounded-xl border p-6 h-fit">
            <h2 className="text-xl font-bold">
              Order Summary
            </h2>

            <div className="flex justify-between mt-6 text-gray-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between mt-3 text-gray-600">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>

            <div className="border-t mt-5 pt-5 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  )
}

export default Cart
