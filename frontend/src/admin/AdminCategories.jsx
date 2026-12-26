import { useEffect, useState } from 'react'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/categoryService'

function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

async function loadCategories() {
  try {
    setError('')
    const data = await getCategories()
    console.log('Categories received:', data)
    setCategories(data)
  } catch (err) {
    console.error('Category loading error:', err)
    setError(err.response?.data?.message || 'Could not load categories.')
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    loadCategories()
  }, [])

  function resetForm() {
    setName('')
    setEditingId(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!name.trim()) {
      setError('Category name is required.')
      return
    }

    try {
      setSaving(true)

      if (editingId !== null) {
        await updateCategory(editingId, { name: name.trim() })
        setSuccess('Category updated successfully.')
      } else {
        await createCategory({ name: name.trim() })
        setSuccess('Category created successfully.')
      }

      resetForm()
      await loadCategories()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save category.')
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(category) {
    setEditingId(category.id)
    setName(category.name)
    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteCategory(category.id)
      setSuccess('Category deleted successfully.')

      if (editingId === category.id) {
        resetForm()
      }

      await loadCategories()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete category.')
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Category Management
        </h1>
        <p className="text-gray-500 mt-2">
          Create, rename, and manage your NovaBd product categories.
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

      {/* Category Form */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold mb-5">
          {editingId !== null ? 'Edit Category' : 'Add New Category'}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter category name"
            className="flex-1 border border-gray-300 rounded-lg p-3"
            maxLength={60}
            required
          />

          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-3 rounded-lg font-semibold"
          >
            {saving
              ? 'Saving...'
              : editingId !== null
                ? 'Update Category'
                : 'Add Category'}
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
        </form>
      </div>

      {/* Category List */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">All Categories</h2>
          <span className="text-gray-500 text-sm">
            {categories.length} categories
          </span>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="text-gray-500">No categories found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-gray-500 text-sm">
                  <th className="py-3 pr-4">Category Name</th>
                  <th className="py-3 pr-4">Products</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-b last:border-0">
                    <td className="py-4 pr-4 font-medium">
                      {category.name}
                    </td>

                    <td className="py-4 pr-4 text-gray-600">
                      {category._count?.products ?? 0}
                    </td>

                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-3 py-2 rounded-lg text-sm"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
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

export default AdminCategories
