import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('mc_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

export const appointmentApi = {
  getByPatient: (userId) => api.get(`/appointments/patient/${userId}`),
  getByDoctor: (userId) => api.get(`/appointments/doctor/${userId}`),
  getAll: () => api.get('/appointments/all'),
  book: (data) => api.post('/appointments/book', data),
  updateStatus: (id, status) => api.put(`/appointments/${id}/status`, { status }),
  getStats: () => api.get('/appointments/stats'),
}

export const prescriptionApi = {
  getByPatient: (userId) => api.get(`/prescriptions/patient/${userId}`),
  getByDoctor: (userId) => api.get(`/prescriptions/doctor/${userId}`),
  getAll: () => api.get('/prescriptions/all'),
  getPending: () => api.get('/prescriptions/pending'),
  create: (data) => api.post('/prescriptions/create', data),
  updateStatus: (id, status) => api.put(`/prescriptions/${id}/status`, { status }),
}

export const labReportApi = {
  getByPatient: (userId) => api.get(`/lab-reports/patient/${userId}`),
  getAll: () => api.get('/lab-reports/all'),
  create: (data) => api.post('/lab-reports/create', data),
}

export const medicalRecordApi = {
  getByPatient: (userId) => api.get(`/medical-records/patient/${userId}`),
  getAll: () => api.get('/medical-records/all'),
  create: (data) => api.post('/medical-records/create', data),
}

export const doctorApi = {
  getAll: () => api.get('/doctors/all'),
  getById: (id) => api.get(`/doctors/${id}`),
  getByUserId: (userId) => api.get(`/doctors/by-user/${userId}`),
  update: (id, data) => api.put(`/doctors/${id}`, data),
}

export const adminApi = {
  getDashboardStats: () => api.get('/admin/dashboard-stats'),
  getUsers: () => api.get('/admin/users'),
  toggleActive: (id) => api.put(`/admin/users/${id}/toggle-active`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
}

export const pharmacistApi = {
  getOrders: () => api.get('/pharmacist/orders'),
  getPendingOrders: () => api.get('/pharmacist/orders/pending'),
  createOrder: (data) => api.post('/pharmacist/orders/create', data),
  updateOrderStatus: (id, data) => api.put(`/pharmacist/orders/${id}/status`, data),
}

export default api
