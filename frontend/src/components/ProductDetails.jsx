
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  getProductReviews,
  submitReview,
  deleteReview,
} from '../services/reviewService'

function ProductDetails({ products = [], onAddToCart, user }) {
  const { id } = useParams()
  const navigate = useNavigate()

  const touchStartX = useRef(null)
  const mainImageRef = useRef(null)

  const [quantity, setQuantity] = useState(1)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedImage, setSelectedImage] = useState('')
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)

  const [reviews, setReviews] = useState([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const [loadingReviews, setLoadingReviews] = useState(true)
  const [savingReview, setSavingReview] = useState(false)
  const [deletingReview, setDeletingReview] = useState(false)

  const [reviewError, setReviewError] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')
  const [cartError, setCartError] = useState('')

  // PRODUCT DATA

  const product = products.find(
    item => String(item.id) === String(id)
  )

  const productImages = useMemo(() => {
    if (!product) return []

    return [
      ...new Set(
        [
          product.image,
          ...(Array.isArray(product.images) ? product.images : []),
        ].filter(
          image =>
            typeof image === 'string' &&
            image.trim() !== ''
        ).map(image => image.trim())
      ),
    ]
  }, [product?.id, product?.image, product?.images])

  const activeImage = productImages.includes(selectedImage)
    ? selectedImage
    : productImages[0] || ''

  const activeImageIndex = productImages.indexOf(activeImage)

  const availableColors = Array.isArray(product?.colors)
    ? product.colors
    : []

  const myReview = useMemo(
    () =>
      reviews.find(
        review => String(review.userId) === String(user?.id)
      ),
    [reviews, user?.id]
  )

  const formattedPrice = Number(product?.price || 0).toLocaleString(
    'en-BD'
  )

  // REVIEWS

  const loadReviews = useCallback(async () => {
    try {
      setLoadingReviews(true)
      setReviewError('')

      const data = await getProductReviews(id)

      setReviews(
        Array.isArray(data.reviews) ? data.reviews : []
      )

      setAverageRating(Number(data.averageRating) || 0)
      setTotalReviews(Number(data.totalReviews) || 0)
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
          'Could not load reviews.'
      )
    } finally {
      setLoadingReviews(false)
    }
  }, [id])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  // RESET WHEN PRODUCT CHANGES

  useEffect(() => {
    setQuantity(1)
    setSelectedColor('')
    setSelectedImage('')
    setImageError(false)
    setImageLoading(true)
    setCartError('')
    setIsViewerOpen(false)
    setIsZoomed(false)
    setReviews([])
    setReviewMessage('')
    setReviewError('')
  }, [id])

  // IMAGE LOADING

  useEffect(() => {
    setImageError(false)

    if (!activeImage) {
      setImageLoading(false)
      return
    }

    setImageLoading(true)

    const image = mainImageRef.current

    if (image?.complete) {
      if (image.naturalWidth > 0) {
        setImageLoading(false)
      } else {
        setImageError(true)
        setImageLoading(false)
      }
    }
  }, [activeImage])

  const handleMainImageLoad = () => {
    setImageLoading(false)
    setImageError(false)
  }

  const handleMainImageError = () => {
    setImageLoading(false)
    setImageError(true)
  }

  // PRELOAD NEXT IMAGE

  useEffect(() => {
    if (!isViewerOpen || productImages.length < 2) return

    const nextIndex =
      (activeImageIndex + 1) % productImages.length

    const nextImage = new Image()
    nextImage.src = productImages[nextIndex]
  }, [isViewerOpen, activeImageIndex, productImages])

  // REVIEW FORM SYNC

  useEffect(() => {
    if (myReview) {
      setRating(Number(myReview.rating) || 5)
      setComment(myReview.comment || '')
    } else {
      setRating(5)
      setComment('')
    }
  }, [myReview])

  // IMAGE NAVIGATION

  const closeViewer = useCallback(() => {
    setIsViewerOpen(false)
    setIsZoomed(false)
  }, [])

  const showPreviousImage = useCallback(() => {
    if (productImages.length < 2) return

    const previousIndex =
      (activeImageIndex - 1 + productImages.length) %
      productImages.length

    setSelectedImage(productImages[previousIndex])
    setIsZoomed(false)
  }, [activeImageIndex, productImages])

  const showNextImage = useCallback(() => {
    if (productImages.length < 2) return

    const nextIndex =
      (activeImageIndex + 1) % productImages.length

    setSelectedImage(productImages[nextIndex])
    setIsZoomed(false)
  }, [activeImageIndex, productImages])

  // VIEWER KEYBOARD CONTROLS

  useEffect(() => {
    if (!isViewerOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') closeViewer()

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        showPreviousImage()
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        showNextImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [
    isViewerOpen,
    closeViewer,
    showPreviousImage,
    showNextImage,
  ])

  function openViewer() {
    if (!activeImage || imageError || imageLoading) return

    setIsViewerOpen(true)
    setIsZoomed(false)
  }

  // TOUCH SWIPE

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0].clientX
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return

    const difference =
      touchStartX.current - event.changedTouches[0].clientX

    if (Math.abs(difference) > 50) {
      if (difference > 0) {
        showNextImage()
      } else {
        showPreviousImage()
      }
    }

    touchStartX.current = null
  }

  // PRODUCT NOT FOUND

  if (!product) {
    return (
      <main className="min-h-[65vh] flex flex-col items-center justify-center px-6 text-center bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <div className="text-6xl mb-5">🛍️</div>

        <h1 className="text-3xl font-extrabold">
          Product not found
        </h1>

        <p className="mt-3 text-gray-500 dark:text-gray-400">
          The product you're looking for may no longer be available.
        </p>

        <button
          onClick={() => navigate('/products')}
          className="mt-7 rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white transition hover:bg-indigo-700"
        >
          Back to Products
        </button>
      </main>
    )
  }

  // ADD TO CART

  function handleAddToCart() {
    setCartError('')

    if (availableColors.length > 0 && !selectedColor) {
      setCartError('Please select a color before adding this product to your cart.')
      return
    }

    if (typeof onAddToCart !== 'function') {
      setCartError('Unable to add this product to your cart. Please try again.')
      return
    }

    onAddToCart(product, quantity, selectedColor || null)
    navigate('/cart')
  }

  // REVIEW SUBMISSION

  async function handleReviewSubmit(event) {
    event.preventDefault()

    setReviewError('')
    setReviewMessage('')

    if (!user) {
      navigate('/login')
      return
    }

    try {
      setSavingReview(true)

      const data = await submitReview(id, {
        rating,
        comment: comment.trim(),
      })

      setReviewMessage(
        data.message || 'Review saved successfully.'
      )

      await loadReviews()
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
          'Could not save your review.'
      )
    } finally {
      setSavingReview(false)
    }
  }

  // DELETE REVIEW

  async function handleDeleteReview() {
    if (!myReview || deletingReview) return

    if (!window.confirm('Delete your review?')) return

    try {
      setDeletingReview(true)
      setReviewError('')
      setReviewMessage('')

      const data = await deleteReview(myReview.id)

      setReviewMessage(
        data.message || 'Review deleted successfully.'
      )

      await loadReviews()
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
          'Could not delete your review.'
      )
    } finally {
      setDeletingReview(false)
    }
  }

  // SHARED DARK MODE CLASSES

  const panel =
    'rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm'

  const heading =
    'font-bold text-gray-900 dark:text-white'

  const muted =
    'text-gray-500 dark:text-gray-400'

  const field =
    'w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 p-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900'

  const secondaryButton =
    'rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-600'

  // MAIN UI

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">

        {/* BREADCRUMB */}

        <div className={`mb-8 flex items-center gap-2 text-sm ${muted}`}>
          <button
            onClick={() => navigate('/')}
            className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            Home
          </button>

          <span>/</span>

          <button
            onClick={() => navigate('/products')}
            className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            Products
          </button>

          <span>/</span>

          <span className="max-w-[150px] truncate font-medium text-gray-900 dark:text-white">
            {product.name}
          </span>
        </div>

        {/* PRODUCT DETAILS */}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-14">

          {/* PRODUCT GALLERY */}

          <section className="min-w-0 space-y-4">

            <div className="group relative overflow-hidden rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">

              <div className="absolute left-4 top-4 z-10 sm:left-6 sm:top-6">
                <span className="rounded-full border border-gray-100 dark:border-gray-600 bg-white/90 dark:bg-gray-800/90 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-700 dark:text-gray-200 shadow-sm backdrop-blur">
                  NOVA COLLECTION
                </span>
              </div>

              <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
                <span className="rounded-full bg-white/90 dark:bg-gray-800/90 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 shadow-sm backdrop-blur">
                  {productImages.length > 0
                    ? `${activeImageIndex + 1} / ${productImages.length}`
                    : 'No images'}
                </span>
              </div>

              {activeImage && !imageError && (
                <button
                  type="button"
                  onClick={openViewer}
                  disabled={imageLoading}
                  className="absolute bottom-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 shadow-md transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 sm:bottom-6 sm:right-6"
                  aria-label="Open fullscreen image viewer"
                  title="View fullscreen"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <circle cx="10.8" cy="10.8" r="6.8" />
                    <path d="m16 16 5 5M10.8 7.5v6.6M7.5 10.8h6.6" />
                  </svg>
                </button>
              )}

              <div className="relative flex min-h-[320px] items-center justify-center bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 sm:min-h-[460px] sm:p-8 lg:min-h-[540px]">

                {imageLoading && activeImage && !imageError && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center">
                    <div
                      className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 dark:border-gray-600 border-t-indigo-600"
                      role="status"
                      aria-label="Loading product image"
                    />
                  </div>
                )}

                {activeImage && !imageError ? (
                  <img
                    ref={mainImageRef}
                    key={activeImage}
                    src={activeImage}
                    alt={product.name}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    onLoad={handleMainImageLoad}
                    onError={handleMainImageError}
                    onClick={openViewer}
                    className={`h-[290px] w-full cursor-zoom-in object-contain transition-opacity duration-300 sm:h-[420px] lg:h-[480px] ${
                      imageLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500">
                    <span className="mb-4 text-6xl">🖼️</span>

                    <p className="font-medium">
                      {activeImage
                        ? 'Image could not be loaded'
                        : 'No product image available'}
                    </p>
                  </div>
                )}

              </div>
            </div>

            {/* THUMBNAILS */}

            {productImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto px-1 py-2">
                {productImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => {
                      setSelectedImage(image)
                      setImageError(false)
                      setImageLoading(true)
                    }}
                    className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-white dark:bg-gray-800 transition sm:h-24 sm:w-24 ${
                      activeImage === image
                        ? 'ring-2 ring-indigo-600 ring-offset-2 ring-offset-gray-50 dark:ring-offset-gray-950'
                        : 'border border-gray-200 dark:border-gray-700 hover:border-indigo-400'
                    }`}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === image}
                  >
                    <img
                      src={image}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {productImages.length > 1 && (
              <p className={`text-xs ${muted}`}>
                Select an image to view it. Open the main image for fullscreen.
              </p>
            )}

          </section>

          {/* PRODUCT INFORMATION */}

          <section className="min-w-0 lg:sticky lg:top-24">

            <div className={`${panel} p-6 sm:p-8 lg:p-10`}>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                {product.category?.name || 'NOVA COLLECTION'}
              </p>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-gray-950 dark:text-white sm:text-4xl lg:text-5xl">
                {product.name}
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <p className="text-3xl font-extrabold text-indigo-700 dark:text-indigo-400 sm:text-4xl">
                  ৳{formattedPrice}
                </p>

                <span className="rounded-full bg-green-50 dark:bg-green-900/30 px-3 py-2 text-xs font-semibold text-green-700 dark:text-green-400">
                  Available
                </span>
              </div>

              <div className="my-7 h-px bg-gray-100 dark:bg-gray-700" />

              <div>
                <h2 className={`mb-2 ${heading}`}>
                  Product Description
                </h2>

                <p className={`whitespace-pre-line text-sm leading-7 sm:text-base ${muted}`}>
                  {product.description ||
                    `Discover the quality and style of ${product.name}.`}
                </p>
              </div>

              {/* COLORS */}

              {availableColors.length > 0 && (
                <div className="mt-8">

                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className={heading}>
                      Choose Your Color
                    </h2>

                    <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {selectedColor || 'Select a color'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {availableColors.map(color => {
                      const isSelected = selectedColor === color

                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => {
                            setSelectedColor(color)
                            setCartError('')
                          }}
                          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-600'
                          }`}
                          aria-pressed={isSelected}
                        >
                          {isSelected ? '✓ ' : ''}
                          {color}
                        </button>
                      )
                    })}
                  </div>

                </div>
              )}

              {/* QUANTITY */}

              <div className="mt-8">
                <h2 className={`mb-4 ${heading}`}>
                  Quantity
                </h2>

                <div className="inline-flex items-center gap-5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 p-2">

                  <button
                    type="button"
                    onClick={() => setQuantity(value => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white dark:bg-gray-600 text-xl font-bold text-gray-700 dark:text-gray-100 shadow-sm transition hover:bg-indigo-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span
                    className="min-w-6 text-center font-bold text-gray-900 dark:text-white"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => setQuantity(value => value + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white dark:bg-gray-600 text-xl font-bold text-gray-700 dark:text-gray-100 shadow-sm transition hover:bg-indigo-600 hover:text-white"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>

                </div>
              </div>

              {cartError && (
                <p
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-600 dark:text-red-400"
                >
                  {cartError}
                </p>
              )}

              <button
                type="button"
                onClick={handleAddToCart}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-100 dark:shadow-none transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-[0.99]"
              >
                Add {quantity} to Cart
                <span aria-hidden="true">→</span>
              </button>

              <p className={`mt-5 text-center text-xs ${muted}`}>
                Thank you for shopping with NOVA.
              </p>

            </div>
          </section>

        </div>

        {/* CUSTOMER REVIEWS */}

        <section className="mt-16 border-t border-gray-200 dark:border-gray-800 pt-12 sm:mt-20">

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              CUSTOMER FEEDBACK
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-950 dark:text-white sm:text-4xl">
              Customer Reviews
            </h2>

            <p className={`mt-2 text-sm sm:text-base ${muted}`}>
              Real feedback from customers about this product.
            </p>
          </div>

          {/* RATING SUMMARY */}

          <div className={`${panel} p-6 sm:p-8`}>
            <div className="flex flex-wrap items-center gap-5">

              <div className="text-5xl font-extrabold text-gray-950 dark:text-white">
                {averageRating.toFixed(1)}
              </div>

              <div>
                <p
                  className="text-2xl tracking-wide text-yellow-400"
                  aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
                >
                  {'★'.repeat(
                    Math.min(5, Math.round(averageRating))
                  )}
                  {'☆'.repeat(
                    5 - Math.min(5, Math.round(averageRating))
                  )}
                </p>

                <p className={`mt-1 text-sm ${muted}`}>
                  {totalReviews} customer review
                  {totalReviews !== 1 ? 's' : ''}
                </p>
              </div>

            </div>
          </div>

          {/* REVIEW FORM */}

          <div className={`${panel} mt-7 p-6 sm:p-8`}>

            <h3 className={`mb-6 text-xl ${heading}`}>
              {myReview ? 'Update Your Review' : 'Write a Review'}
            </h3>

            {!user ? (
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Please{' '}
                <button
                  onClick={() => navigate('/login')}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  log in
                </button>{' '}
                to write a review.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit}>

                <label className={`mb-3 block ${heading}`}>
                  Your Rating
                </label>

                <div className="mb-7 flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-3xl transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        star <= rating
                          ? 'text-yellow-400'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                      aria-label={`Rate ${star} out of 5`}
                      aria-pressed={rating === star}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <label
                  htmlFor="review-comment"
                  className={`mb-3 block ${heading}`}
                >
                  Your Comment
                </label>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={event => setComment(event.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Share your experience with this product..."
                  className={field + ' resize-y'}
                />

                <p className={`mt-2 text-right text-xs ${muted}`}>
                  {comment.length}/1000 characters
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4">

                  <button
                    type="submit"
                    disabled={savingReview || deletingReview}
                    className="rounded-xl bg-indigo-600 px-7 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingReview
                      ? 'Saving...'
                      : myReview
                        ? 'Update Review'
                        : 'Submit Review'}
                  </button>

                  {myReview && (
                    <button
                      type="button"
                      onClick={handleDeleteReview}
                      disabled={deletingReview || savingReview}
                      className="rounded-xl px-4 py-3 font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
                    >
                      {deletingReview
                        ? 'Deleting...'
                        : 'Delete My Review'}
                    </button>
                  )}

                </div>
              </form>
            )}

            {reviewError && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-600 dark:text-red-400"
              >
                {reviewError}
              </p>
            )}

            {reviewMessage && (
              <p
                role="status"
                className="mt-5 rounded-xl border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/40 p-3 text-sm text-green-700 dark:text-green-400"
              >
                {reviewMessage}
              </p>
            )}

          </div>

          {/* REVIEW LIST */}

          <div className="mt-10">

            <h3 className={`mb-6 text-2xl ${heading}`}>
              What Customers Say
            </h3>

            {loadingReviews ? (
              <div className={`${panel} p-8 text-center`}>
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 dark:border-gray-600 border-t-indigo-600" />

                <p className={`mt-3 text-sm ${muted}`}>
                  Loading reviews...
                </p>
              </div>
            ) : reviews.length === 0 ? (
              <div className={`${panel} p-8 text-center`}>
                <p className={muted}>
                  No reviews yet. Be the first to share your experience!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map(review => (
                  <article
                    key={review.id}
                    className={`${panel} p-6 sm:p-7`}
                  >

                    <div className="flex flex-wrap items-start justify-between gap-4">

                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {review.user?.name || 'Customer'}
                        </p>

                        <p
                          className="mt-2 text-lg text-yellow-400"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {'★'.repeat(
                            Math.max(0, Math.min(5, Number(review.rating) || 0))
                          )}
                          {'☆'.repeat(
                            5 - Math.max(0, Math.min(5, Number(review.rating) || 0))
                          )}
                        </p>
                      </div>

                      <time
                        className={`text-xs ${muted}`}
                        dateTime={review.createdAt}
                      >
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ''}
                      </time>

                    </div>

                    {review.comment && (
                      <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-600 dark:text-gray-300">
                        {review.comment}
                      </p>
                    )}

                  </article>
                ))}
              </div>
            )}

          </div>
        </section>

      </div>

      {/* FULLSCREEN IMAGE VIEWER */}

      {isViewerOpen && activeImage && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Product image viewer"
          onClick={closeViewer}
        >

          <div
            className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-10"
            onClick={event => event.stopPropagation()}
          >

            <div className="min-w-0 pr-3 text-white">
              <p className="truncate text-sm font-semibold sm:text-base">
                {product.name}
              </p>

              <p className="mt-1 text-xs text-white/50">
                Image {activeImageIndex + 1} of {productImages.length}
              </p>
            </div>

            <div className="flex flex-shrink-0 items-center gap-2">

              <button
                type="button"
                onClick={() => setIsZoomed(value => !value)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label={isZoomed ? 'Reset zoom' : 'Zoom image'}
              >
                {isZoomed ? '⊖' : '⊕'}
              </button>

              <button
                type="button"
                onClick={closeViewer}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Close image viewer"
              >
                ×
              </button>

            </div>
          </div>

          {productImages.length > 1 && (
            <button
              type="button"
              onClick={event => {
                event.stopPropagation()
                showPreviousImage()
              }}
              className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/25 sm:left-8 sm:h-14 sm:w-14"
              aria-label="Previous image"
            >
              ‹
            </button>
          )}

          <div
            className="flex h-full w-full items-center justify-center overflow-hidden pb-24 pt-16"
            onClick={event => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              key={activeImage}
              src={activeImage}
              alt={`${product.name} fullscreen`}
              decoding="async"
              draggable="false"
              onClick={() => setIsZoomed(value => !value)}
              className={`max-h-full max-w-full select-none object-contain transition-transform duration-300 ${
                isZoomed
                  ? 'scale-150 cursor-zoom-out'
                  : 'scale-100 cursor-zoom-in'
              }`}
            />
          </div>

          {productImages.length > 1 && (
            <button
              type="button"
              onClick={event => {
                event.stopPropagation()
                showNextImage()
              }}
              className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/25 sm:right-8 sm:h-14 sm:w-14"
              aria-label="Next image"
            >
              ›
            </button>
          )}

          {productImages.length > 1 && (
            <div
              className="absolute bottom-5 left-0 right-0 flex justify-center gap-2 overflow-x-auto px-4"
              onClick={event => event.stopPropagation()}
            >
              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => {
                    setSelectedImage(image)
                    setIsZoomed(false)
                  }}
                  className={`h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg transition sm:h-16 sm:w-16 ${
                    activeImage === image
                      ? 'opacity-100 ring-2 ring-white ring-offset-2 ring-offset-black'
                      : 'opacity-50 hover:opacity-100'
                  }`}
                  aria-label={`Open image ${index + 1}`}
                  aria-pressed={activeImage === image}
                >
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <p className="absolute bottom-1 hidden text-[10px] text-white/40 sm:block">
            USE ← → TO NAVIGATE · ESC TO CLOSE · CLICK IMAGE TO ZOOM
          </p>

        </div>
      )}

    </main>
  )
}

export default ProductDetails
