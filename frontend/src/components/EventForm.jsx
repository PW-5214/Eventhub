import React, { useState, useEffect } from 'react';

const EventForm = ({ initialData, onSubmit, loading, buttonText = 'Save Event' }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    eventDate: '',
    ticketPrice: '',
    capacity: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialData) {
      // Format local datetime string YYYY-MM-DDTHH:mm for datetime-local input
      let formattedDate = '';
      if (initialData.eventDate) {
        const d = new Date(initialData.eventDate);
        formattedDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
      }
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        location: initialData.location || '',
        eventDate: formattedDate,
        ticketPrice: initialData.ticketPrice ?? '',
        capacity: initialData.capacity ?? '',
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title.trim() || !formData.description.trim() || !formData.location.trim()) {
      setFormError('Please fill in all required text fields.');
      return;
    }
    if (!formData.eventDate) {
      setFormError('Please select a valid future event date and time.');
      return;
    }
    if (new Date(formData.eventDate) <= new Date()) {
      setFormError('Event date and time must be set in the future.');
      return;
    }
    if (formData.ticketPrice === '' || Number(formData.ticketPrice) < 0) {
      setFormError('Ticket price must be 0 or greater.');
      return;
    }
    if (!formData.capacity || Number(formData.capacity) < 1) {
      setFormError('Total ticket capacity must be at least 1.');
      return;
    }

    onSubmit({
      ...formData,
      ticketPrice: parseFloat(formData.ticketPrice),
      capacity: parseInt(formData.capacity, 10),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="event-form">
      {formError && <div className="alert alert-danger">{formError}</div>}

      <div className="form-group">
        <label className="form-label" htmlFor="title">Event Title *</label>
        <input
          id="title"
          name="title"
          type="text"
          className="form-control"
          placeholder="e.g., Annual Tech Innovators Summit 2026"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="description">Event Description *</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className="form-control"
          placeholder="Detailed overview of what attendees can expect, schedule highlights, speakers, etc."
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="location">Event Location *</label>
          <input
            id="location"
            name="location"
            type="text"
            className="form-control"
            placeholder="e.g., Main Auditorium, Pune or Online (Zoom)"
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="eventDate">Date & Time *</label>
          <input
            id="eventDate"
            name="eventDate"
            type="datetime-local"
            className="form-control"
            value={formData.eventDate}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="ticketPrice">Ticket Price (₹) *</label>
          <input
            id="ticketPrice"
            name="ticketPrice"
            type="number"
            step="0.01"
            min="0"
            className="form-control"
            placeholder="0.00 for free events"
            value={formData.ticketPrice}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="capacity">Total Capacity (Tickets) *</label>
          <input
            id="capacity"
            name="capacity"
            type="number"
            min="1"
            className="form-control"
            placeholder="e.g., 100"
            value={formData.capacity}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Processing...' : buttonText}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
