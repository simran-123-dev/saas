import api from './api'

export const subscriptionService = {
  getPlans: () => api.get('/subscriptions/plans'),
  getCurrent: () => api.get('/subscriptions/current'),
  activate: (data) => api.post('/subscriptions/activate', data),
  cancel: (subscriptionId, reason) => 
    api.put(`/subscriptions/${subscriptionId}/cancel`, { reason }),
  resume: (subscriptionId) => 
    api.put(`/subscriptions/${subscriptionId}/resume`),
  getInvoices: (subscriptionId) => 
    api.get(`/subscriptions/${subscriptionId}/invoices`),
}