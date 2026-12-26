
import api from "./api"

export async function updateProfile(profileData) {
  const response = await api.patch("/profile", profileData)
  return response.data
}

export async function uploadProfilePhoto(photo) {
  const formData = new FormData()
  formData.append("photo", photo)

  const response = await api.post(
    "/profile/photo",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  )

  return response.data
}

export async function changePassword(passwordData) {
  const response = await api.patch(
    "/profile/password",
    passwordData
  )

  return response.data
}
