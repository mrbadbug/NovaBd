
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { updateProfile, uploadProfilePhoto, changePassword } from '../services/profileService'

function Profile({ user, onUserUpdate }) {
  const fileInputRef = useRef(null)

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [address, setAddress] = useState(user?.address || '')

  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [photoPreview, setPhotoPreview] = useState(
    user?.avatarUrl || ''
  )

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)

  if (!user) {
    return (
      <main className="min-h-[70vh] flex flex-col items-center justify-center px-5">
        <div className="bg-white border rounded-2xl p-10 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">
            Please log in
          </h1>
          <p className="text-gray-500 mt-2">
            Log in to view your NOVA account.
          </p>
          <Link
            to="/login"
            className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </main>
    )
  }

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : 'Not available'

  const updatedDate = user.updatedAt
    ? new Date(user.updatedAt).toLocaleDateString()
    : 'Not available'

  const initials = user.name?.charAt(0)?.toUpperCase() || 'U'

  const completionFields = [
    user.name,
    user.email,
    user.phone,
    user.address,
    user.avatarUrl,
  ]

  const completedFields = completionFields.filter(
    value => String(value || '').trim().length > 0
  ).length

  const completionPercentage = Math.round(
    (completedFields / completionFields.length) * 100
  )

  function startEditing() {
    setName(user.name || '')
    setEmail(user.email || '')
    setPhone(user.phone || '')
    setAddress(user.address || '')
    setMessage('')
    setError('')
    setEditing(true)
  }

  function cancelEditing() {
    setName(user.name || '')
    setEmail(user.email || '')
    setPhone(user.phone || '')
    setAddress(user.address || '')
    setEditing(false)
    setError('')
  }

  async function handlePhotoUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG or WebP image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.')
      event.target.value = ''
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('Uploading profile photo...')

      const data = await uploadProfilePhoto(file)

      onUserUpdate(data.user)
      setPhotoPreview(data.user.avatarUrl || '')
      setMessage('Profile photo updated successfully.')
    } catch (err) {
      setMessage('')
      setError(
        err.response?.data?.message || 'Could not upload profile photo.'
      )
    } finally {
      setSaving(false)
      event.target.value = ''
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.')
      return
    }

    try {
      setSaving(true)

      const data = await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      })

      onUserUpdate(data.user)
      setPhotoPreview(data.user.avatarUrl || '')
      setEditing(false)
      setMessage('Your profile has been updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not update your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handlePasswordSubmit(event) {
  event.preventDefault()

  setPasswordMessage('')
  setPasswordError('')

  if (!currentPassword || !newPassword || !confirmPassword) {
    setPasswordError('Please fill in all password fields.')
    return
  }

  if (newPassword.length < 8) {
    setPasswordError('New password must be at least 8 characters.')
    return
  }

  if (new TextEncoder().encode(newPassword).length > 72) {
    setPasswordError('New password is too long.')
    return
  }

  if (newPassword !== confirmPassword) {
    setPasswordError('New passwords do not match.')
    return
  }

  try {
    setPasswordSaving(true)

    const data = await changePassword({
      currentPassword,
      newPassword,
    })

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordMessage(
      data.message || 'Password changed successfully.'
    )
  } catch (err) {
    setPasswordError(
      err.response?.data?.message || 'Could not change password.'
    )
  } finally {
    setPasswordSaving(false)
  }
}

  const inputClass =
    'w-full border border-gray-200 rounded-xl px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 bg-gray-50 focus:bg-white'

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 md:px-6 md:py-14">
      <div className="max-w-6xl mx-auto">

        {/* PAGE HEADER */}
        <div className="mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
            NOVA / MY ACCOUNT
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your personal information and account preferences.
          </p>
        </div>

        {/* PROFILE CARD */}
        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-9 mb-7">
          <div className="flex flex-col sm:flex-row items-center gap-6">

            {/* PROFILE PHOTO */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 rounded-full overflow-hidden bg-indigo-100 text-indigo-700 flex items-center justify-center text-4xl font-bold border-4 border-indigo-50">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={saving}
                aria-label="Change profile photo"
                className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white border-4 border-white shadow-md disabled:opacity-50"
              >
                <span className="text-xl">+</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            {/* USER DETAILS */}
            <div className="text-center sm:text-left flex-1">
              <h2 className="text-2xl font-bold text-gray-900">
                {user.name}
              </h2>

              <p className="text-gray-500 mt-1 break-all">
                {user.email}
              </p>

              <div className="flex flex-wrap gap-2 mt-4 justify-center sm:justify-start">
                <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-full">
                  {user.role}
                </span>

                <span className="bg-green-50 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full">
                  Active Account
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={startEditing}
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition disabled:opacity-50"
            >
              Edit Profile
            </button>
          </div>
        </section>

        {/* NOTIFICATIONS */}
        {message && (
          <div
            role="status"
            className="bg-green-50 border border-green-200 text-green-700 px-5 py-4 rounded-xl mb-6"
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">

          {/* PERSONAL INFORMATION */}
          <section className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
            <div className="flex items-center justify-between mb-7">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Personal Information
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Your personal and contact details.
                </p>
              </div>

              <span className="text-indigo-600 text-xl">✦</span>
            </div>

            {editing ? (
              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={event => setPhone(event.target.value)}
                    placeholder="Enter your phone number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Delivery Address
                  </label>
                  <textarea
                    value={address}
                    onChange={event => setAddress(event.target.value)}
                    placeholder="Enter your delivery address"
                    rows={4}
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-7 py-3 rounded-xl font-semibold transition disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>

                  <button
                    type="button"
                    onClick={cancelEditing}
                    disabled={saving}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-7 py-3 rounded-xl font-semibold transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">

                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Full Name
                  </p>
                  <p className="font-semibold text-gray-900">
                    {user.name}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Email Address
                  </p>
                  <p className="font-semibold text-gray-900 break-all">
                    {user.email}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Phone Number
                  </p>
                  <p className="font-semibold text-gray-900">
                    {user.phone || 'Not provided'}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Account Type
                  </p>
                  <p className="font-semibold text-gray-900">
                    {user.role}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-sm text-gray-400 mb-1">
                    Delivery Address
                  </p>
                  <p className="font-semibold text-gray-900 whitespace-pre-line">
                    {user.address || 'Not provided'}
                  </p>
                </div>

              </div>
            )}
          </section>

          {/* ACCOUNT DETAILS */}
          <div className="space-y-7">

            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-7">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Account Details
              </h2>

              <div className="space-y-5">
                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Member Since
                  </p>
                  <p className="font-semibold text-gray-900">
                    {joinedDate}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Account Status
                  </p>
                  <p className="font-semibold text-green-600">
                    Active
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    Last Updated
                  </p>
                  <p className="font-semibold text-gray-900">
                    {updatedDate}
                  </p>
                </div>
              </div>
            </section>

            {/* PROFILE COMPLETION */}
            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-7">
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-bold text-gray-900">
                  Profile Completion
                </h2>
                <span className="text-indigo-600 font-bold">
                  {completionPercentage}%
                </span>
              </div>

              <div
                className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile completion"
              >
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>

              <p className="text-sm text-gray-500 mt-4">
                Complete your profile details to make your NOVA account more useful.
              </p>

              {completionPercentage < 100 && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold mt-4"
                >
                  Complete Profile →
                </button>
              )}
            </section>
          </div>
        </div>

              {/* SECURITY / CHANGE PASSWORD */}
              <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 mt-7">
                  <div className="mb-7">
                      <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                          ACCOUNT SECURITY
                      </p>

                      <h2 className="text-xl font-bold text-gray-900 mt-2">
                          Change Password
                      </h2>

                      <p className="text-sm text-gray-500 mt-2">
                          Keep your NOVA account secure by using a strong, unique password.
                      </p>
                  </div>

                  {passwordMessage && (
                      <div role="status" className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-5">
                          {passwordMessage}
                      </div>
                  )}

                  {passwordError && (
                      <div role="alert" className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5">
                          {passwordError}
                      </div>
                  )}

                  <form onSubmit={handlePasswordSubmit} className="space-y-5 max-w-2xl">
                      <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Current Password
                          </label>

                          <input
                              type={showPasswords ? 'text' : 'password'}
                              value={currentPassword}
                              onChange={event => setCurrentPassword(event.target.value)}
                              className={inputClass}
                              placeholder="Enter current password"
                              autoComplete="current-password"
                              required
                          />
                      </div>

                      <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                              New Password
                          </label>

                          <input
                              type={showPasswords ? 'text' : 'password'}
                              value={newPassword}
                              onChange={event => setNewPassword(event.target.value)}
                              className={inputClass}
                              placeholder="Enter new password"
                              autoComplete="new-password"
                              required
                          />
                      </div>

                      <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Confirm New Password
                          </label>

                          <input
                              type={showPasswords ? 'text' : 'password'}
                              value={confirmPassword}
                              onChange={event => setConfirmPassword(event.target.value)}
                              className={inputClass}
                              placeholder="Confirm new password"
                              autoComplete="new-password"
                              required
                          />
                      </div>

                      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                          <input
                              type="checkbox"
                              checked={showPasswords}
                              onChange={event => setShowPasswords(event.target.checked)}
                              className="accent-indigo-600"
                          />
                          Show passwords
                      </label>

                      <p className="text-xs text-gray-500">
                          Use at least 8 characters. A longer, unique password is recommended.
                      </p>

                      <button
                          type="submit"
                          disabled={passwordSaving}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-7 py-3 rounded-xl font-semibold transition disabled:opacity-50"
                      >
                          {passwordSaving ? 'Updating...' : 'Update Password'}
                      </button>
                  </form>
              </section>

        {/* ORDER HISTORY */}
        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 mt-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                My Orders
              </h2>
              <p className="text-gray-500 mt-2">
                View your purchases and keep track of your orders.
              </p>
            </div>

            <Link
              to="/orders"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl text-center font-semibold transition"
            >
              View Order History
            </Link>
          </div>
        </section>

        {/* FOOTER LINK */}
        <div className="text-center mt-9">
          <Link
            to="/"
            className="text-indigo-600 font-semibold hover:text-indigo-800 transition"
          >
            ← Continue Shopping
          </Link>
        </div>

      </div>
    </main>
  )
}

export default Profile
