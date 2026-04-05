import axios from 'axios'

const BASE = 'http://localhost:8000/api'

export const analyzeMenu = async (file, language, restaurantName) => {
  const form = new FormData()
  form.append('file', file)
  form.append('language', language || 'English')
  form.append('restaurant_name', restaurantName || 'Menu Scan')
  const res = await axios.post(`${BASE}/analyze-menu`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 90000
  })
  return res.data
}

export const getHistory = async () => {
  const res = await axios.get(`${BASE}/history`)
  return res.data
}

export const getScan = async (id) => {
  const res = await axios.get(`${BASE}/scan/${id}`)
  return res.data
}

export const deleteScan = async (id) => {
  const res = await axios.delete(`${BASE}/scan/${id}`)
  return res.data
}

export const searchRestaurant = async (name) => {
  const res = await axios.get(`${BASE}/restaurant-search`, { params: { name } })
  return res.data
}
