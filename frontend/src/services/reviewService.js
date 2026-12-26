import api from "./api"

// Get reviews for a product
export async function getProductReviews(productId) {
  const response = await api.get(`/reviews/product/${productId}`)
  return response.data
}

// Add or update a review
export async function submitReview(productId, reviewData) {
  const response = await api.post(
    `/reviews/${productId}`,
    reviewData
  )
  return response.data
}

// Delete your review
export async function deleteReview(reviewId) {
  const response = await api.delete(`/reviews/${reviewId}`)
  return response.data
}
