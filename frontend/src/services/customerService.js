import api from "./api"

// Admin: Get all registered customers
export async function getAllCustomers() {
  const response = await api.get("/auth/admin/customers")
  return response.data
}