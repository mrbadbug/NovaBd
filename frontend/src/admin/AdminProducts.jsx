import { useEffect, useState } from 'react'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/productService'
import { getCategories } from '../services/categoryService'

const emptyForm = {
  name: '',
  categoryId: '',
  price: '',
  description: '',
  colors: '',
}

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [images, setImages] = useState([])
  const [imageUrl, setImageUrl] = useState('')
  const [coverImage, setCoverImage] = useState('')

  async function loadProducts() {
    try {
      const data = await getProducts()
      setProducts(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load products.')
    } finally {
      setLoading(false)
    }
  }

  async function loadCategories() {
    try {
      const data = await getCategories()
      setCategories(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load categories.')
    } finally {
      setCategoriesLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
    loadCategories()
  }, [])

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setImages([])
    setImageUrl('')
    setCoverImage('')
  }

  function handleAddImage() {
    const url = imageUrl.trim()

    if (!url) {
      setError('Please enter an image URL.')
      return
    }

    try {
      const parsedUrl = new URL(url)

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        setError('Please enter a valid HTTP or HTTPS image URL.')
        return
      }
    } catch {
      setError('Please enter a valid image URL.')
      return
    }

    if (images.some(item => item.url === url)) {
      setError('This image URL has already been added.')
      return
    }

    if (images.length >= 10) {
      setError('You can add a maximum of 10 product images.')
      return
    }

    setImages(previous => [...previous, { url }])

    if (!coverImage) {
      setCoverImage(url)
    }

    setImageUrl('')
    setError('')
    setSuccess('')
  }

  function handleRemoveImage(url) {
    const remaining = images.filter(item => item.url !== url)

    setImages(remaining)

    if (coverImage === url) {
      setCoverImage(remaining[0]?.url || '')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim() || !form.categoryId) {
      setError('Product name and category are required.')
      return
    }

    const price = Number(form.price)
    const categoryId = Number(form.categoryId)

    if (!form.price.trim() || !Number.isFinite(price) || price <= 0) {
      setError('Please enter a valid price greater than zero.')
      return
    }

    if (!Number.isInteger(categoryId) || categoryId < 1) {
      setError('Please select a valid category.')
      return
    }

    const colors = [
      ...new Set(
        form.colors
          .split(',')
          .map(color => color.trim())
          .filter(Boolean)
      ),
    ]

    if (colors.length > 20 || colors.some(color => color.length > 40)) {
      setError('Add up to 20 colors. Each color must be 40 characters or fewer.')
      return
    }

    if (images.length > 0 && !coverImage) {
      setError('Please select a cover image.')
      return
    }

    const imageUrls = images.map(item => item.url)

    const productData = {
      name: form.name.trim(),
      categoryId,
      price,
      description: form.description.trim(),
      image: coverImage || null,
      images: imageUrls,
      colors,
    }

    try {
      setSaving(true)

      if (editingId !== null) {
        await updateProduct(editingId, productData)
        setSuccess('Product updated successfully.')
      } else {
        await createProduct(productData)
        setSuccess('Product added successfully.')
      }

      resetForm()
      await loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product.')
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(product) {
    const productImages =
      Array.isArray(product.images) && product.images.length
        ? product.images
        : product.image
          ? [product.image]
          : []

    setEditingId(product.id)

    setForm({
      name: product.name || '',
      categoryId: String(product.categoryId || product.category?.id || ''),
      price: String(product.price ?? ''),
      description: product.description || '',
      colors: Array.isArray(product.colors)
        ? product.colors.join(', ')
        : '',
    })

    setImages(productImages.map(url => ({ url })))
    setImageUrl('')
    setCoverImage(product.image || productImages[0] || '')

    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteProduct(id)
      setSuccess('Product deleted successfully.')

      if (editingId === id) {
        resetForm()
      }

      await loadProducts()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete product.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Product Management
        </h1>
        <p className="text-gray-500 mt-2">
          Add, update, and manage your NovaBd store products.
        </p>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-5">
          {success}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-10">
        <h2 className="text-xl font-bold mb-6">
          {editingId !== null ? 'Edit Product' : 'Add New Product'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Product Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full border border-gray-300 rounded-lg p-3"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Category
              </label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 bg-white"
                required
                disabled={categoriesLoading || categories.length === 0}
              >
                <option value="">
                  {categoriesLoading
                    ? 'Loading categories...'
                    : categories.length === 0
                      ? 'No categories available'
                      : 'Select a category'}
                </option>

                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Price
              </label>
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                className="w-full border border-gray-300 rounded-lg p-3"
                required
              />
            </div>
          </div>

          {/* PRODUCT IMAGE URLS */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Product Image URLs
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="url"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddImage()
                  }
                }}
                placeholder="https://example.com/product-image.jpg"
                className="flex-1 border border-gray-300 rounded-lg p-3"
              />

              <button
                type="button"
                onClick={handleAddImage}
                disabled={images.length >= 10}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Add Image
              </button>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Paste a direct HTTP or HTTPS image URL. You can add up to 10 images.
            </p>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-5">
                {images.map((item, index) => (
                  <div
                    key={item.url}
                    className={`border-2 rounded-xl overflow-hidden ${
                      coverImage === item.url
                        ? 'border-indigo-600'
                        : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={`Product preview ${index + 1}`}
                      onError={e => {
                        e.currentTarget.style.opacity = '0.3'
                      }}
                      className="w-full h-32 object-cover"
                    />

                    {coverImage === item.url && (
                      <span className="block bg-indigo-600 text-white text-xs px-2 py-1 text-center">
                        Cover Image
                      </span>
                    )}

                    <div className="p-2 space-y-2">
                      <button
                        type="button"
                        onClick={() => setCoverImage(item.url)}
                        className="w-full bg-indigo-50 text-indigo-700 text-xs py-2 rounded"
                      >
                        Make Cover
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(item.url)}
                        className="w-full bg-red-50 text-red-600 text-xs py-2 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PRODUCT COLORS */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Available Colors
            </label>
            <input
              name="colors"
              value={form.colors}
              onChange={handleChange}
              placeholder="Black, White, Blue, Red"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
            <p className="text-sm text-gray-500 mt-2">
              Separate colors with commas. Leave empty if the product has no color options.
            </p>

            {form.colors.trim() && (
              <div className="flex flex-wrap gap-2 mt-3">
                {[...new Set(
                  form.colors.split(',').map(color => color.trim()).filter(Boolean)
                )].map(color => (
                  <span
                    key={color}
                    className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm"
                  >
                    {color}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the product"
              rows="4"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={
                saving ||
                categoriesLoading ||
                categories.length === 0
              }
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-3 rounded-lg font-semibold"
            >
              {saving
                ? 'Saving...'
                : editingId !== null
                  ? 'Update Product'
                  : 'Add Product'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-200 hover:bg-gray-300 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* PRODUCT LIST */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">All Products</h2>
          <span className="text-gray-500 text-sm">
            {products.length} products
          </span>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-500">No products found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-gray-500 text-sm">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3 pr-4">Photos</th>
                  <th className="py-3 pr-4">Colors</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map(product => (
                  <tr key={product.id} className="border-b last:border-0">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3 min-w-48">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100" />
                        )}

                        <span className="font-medium">{product.name}</span>
                      </div>
                    </td>

                    <td className="py-4 pr-4 text-gray-600">
                      {product.category?.name || 'Uncategorized'}
                    </td>

                    <td className="py-4 pr-4 font-semibold">
                      ${Number(product.price).toLocaleString()}
                    </td>

                    <td className="py-4 pr-4 text-gray-600">
                      {product.images?.length || (product.image ? 1 : 0)}
                    </td>

                    <td className="py-4 pr-4 text-gray-600">
                      {product.colors?.length
                        ? product.colors.join(', ')
                        : '—'}
                    </td>

                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-3 py-2 rounded-lg text-sm"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(product.id)}
                          className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-2 rounded-lg text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminProducts
