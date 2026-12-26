import { useState } from 'react'
import { Link } from 'react-router-dom'

function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false)

  function handleAddToCart() {
    onAddToCart(product, 1)
    setAdded(true)

    setTimeout(() => {
      setAdded(false)
    }, 1400)
  }

  return (
    <article className="group relative bg-white dark:bg-[#111827] rounded-[24px] overflow-hidden border border-gray-100 dark:border-gray-800 hover:border-indigo-200 dark:hover:border-indigo-500/40 shadow-sm hover:shadow-xl hover:shadow-indigo-950/5 dark:hover:shadow-black/30 transition-all duration-500 hover:-translate-y-1">

      {/* PRODUCT IMAGE */}
      <Link
        to={`/products/${product.id}`}
        className="block relative overflow-hidden bg-gray-100 dark:bg-gray-900"
      >
        <div className="aspect-[4/4.5] overflow-hidden">

          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />

        </div>

        {/* IMAGE OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* VIEW PRODUCT */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <span className="whitespace-nowrap bg-white/90 backdrop-blur-xl text-gray-900 text-xs font-semibold px-5 py-3 rounded-full shadow-lg">
            View Product ↗
          </span>
        </div>
      </Link>

      {/* PRODUCT INFORMATION */}
      <div className="p-5">

        <p className="text-[11px] uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400 font-semibold">
          {product.category?.name || 'NOVA Collection'}
        </p>

        <Link to={`/products/${product.id}`}>
          <h3 className="text-base font-semibold mt-2 text-gray-900 dark:text-white line-clamp-2 min-h-12 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">
            {product.name}
          </h3>
        </Link>

        {/* PRICE AND BUTTON */}
        <div className="flex items-center justify-between gap-3 mt-5">

          <div>
            <p className="text-xs text-gray-400 mb-1">
              Price
            </p>

            <p className="text-xl font-bold tracking-tight text-gray-950 dark:text-white">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-semibold transition-all duration-300 active:scale-95 ${
              added
                ? 'bg-green-600 text-white'
                : 'bg-gray-950 dark:bg-white text-white dark:text-gray-950 hover:bg-indigo-600 dark:hover:bg-indigo-400 hover:text-white'
            }`}
          >
            {added ? (
              <>
                <span>✓</span>
                Added
              </>
            ) : (
              <>
                <span>+</span>
                Add to Cart
              </>
            )}
          </button>

        </div>

      </div>

    </article>
  )
}

export default ProductCard
