import api from './api';

export const REQUEST_CATEGORIES = [
  'Academic Help',
  'Technical Help',
  'Career Guidance',
  'Digital Assistance',
  'Personal Development',
  'Other',
];

export const REQUEST_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const REQUEST_STATUSES = ['Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled'];

export const requestService = {
  async createRequest(data) {
    const res = await api.post('/requests', data);
    return res.data;
  },

  async getRequests(params = {}) {
    const res = await api.get('/requests', { params });
    return res.data;
  },

  async getMyRequests(params = {}) {
    const res = await api.get('/requests/my-requests', { params });
    return res.data;
  },

  async getRequestById(id) {
    const res = await api.get(`/requests/${id}`);
    return res.data;
  },

  async updateRequest(id, data) {
    const res = await api.put(`/requests/${id}`, data);
    return res.data;
  },

  async deleteRequest(id) {
    const res = await api.delete(`/requests/${id}`);
    return res.data;
  },
};

export const volunteerService = {
  async getVolunteers(params = {}) {
    const res = await api.get('/volunteers', { params });
    return res.data;
  },

  async getAvailableRequests(params = {}) {
    const res = await api.get('/volunteers/available-requests', { params });
    return res.data;
  },

  async acceptRequest(id) {
    const res = await api.post(`/volunteers/accept/${id}`);
    return res.data;
  },

  async getMyAcceptedRequests(params = {}) {
    const res = await api.get('/volunteers/my-requests', { params });
    return res.data;
  },

  async updateRequestStatus(id, data) {
    const res = await api.put(`/volunteers/update-status/${id}`, data);
    return res.data;
  },
};

export const feedbackService = {
  async submitFeedback(data) {
    const res = await api.post('/feedback', data);
    return res.data;
  },

  async getMyFeedback(params = {}) {
    const res = await api.get('/feedback/my-feedback', { params });
    return res.data;
  },

  async getVolunteerFeedback(volunteerId, params = {}) {
    const res = await api.get(`/feedback/volunteer/${volunteerId}`, { params });
    return res.data;
  },
};

export const adminService = {
  async getDashboard() {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  async getUsers(params = {}) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  async getVolunteers(params = {}) {
    const res = await api.get('/admin/volunteers', { params });
    return res.data;
  },

  async getRequests(params = {}) {
    const res = await api.get('/admin/requests', { params });
    return res.data;
  },

  async getFeedback(params = {}) {
    const res = await api.get('/admin/feedback', { params });
    return res.data;
  },

  async toggleUserStatus(userId, isActive) {
    const res = await api.put(`/admin/users/${userId}/status`, { isActive });
    return res.data;
  },

  async deleteRequest(requestId) {
    const res = await api.delete(`/admin/requests/${requestId}`);
    return res.data;
  },

  async deleteFeedback(feedbackId) {
    const res = await api.delete(`/admin/feedback/${feedbackId}`);
    return res.data;
  },
};

export default requestService;
