import api from './api';

export const bookingService = {
  async bookTicket(data) {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  async getMyBookings() {
    const response = await api.get('/bookings/my');
    return response.data;
  },

  async getBookingById(id) {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  async cancelBooking(id) {
    const response = await api.put(`/bookings/${id}/cancel`);
    return response.data;
  },

  async verifyTicket(reference) {
    const response = await api.get(`/bookings/verify/${encodeURIComponent(reference.trim())}`);
    return response.data;
  },

  async checkInTicket(reference) {
    const response = await api.put(`/bookings/check-in/${encodeURIComponent(reference.trim())}`);
    return response.data;
  },

  async getEventBookings(eventId) {
    const response = await api.get(`/organizer/events/${eventId}/bookings`);
    return response.data;
  },

  // Admin APIs
  async getAdminDashboard() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  async getAdminUsers() {
    const response = await api.get('/admin/users');
    return response.data;
  },

  async getAdminPendingEvents() {
    const response = await api.get('/admin/events/pending');
    return response.data;
  },

  async getAdminAllEvents() {
    const response = await api.get('/admin/events');
    return response.data;
  },

  async approveEvent(id) {
    const response = await api.put(`/admin/events/${id}/approve`);
    return response.data;
  },

  async rejectEvent(id) {
    const response = await api.put(`/admin/events/${id}/reject`);
    return response.data;
  },

  async getAdminBookings() {
    const response = await api.get('/admin/bookings');
    return response.data;
  },
};

export default bookingService;
