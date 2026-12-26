import api from "./api"

export async function createOrder(orderData) {
  const response = await api.post("/orders", orderData)
  return response.data
}

export async function getMyOrders() {
  const response = await api.get("/orders/my-orders")
  return response.data
}

// Admin: Get all customer orders
export async function getAllOrders() {
  const response = await api.get("/orders/admin/all")
  return response.data
}

// Admin: Update an order's status
export async function updateOrderStatus(id, status) {
  const response = await api.patch(`/orders/admin/${id}/status`, {
    status,
  })
  return response.data
}
