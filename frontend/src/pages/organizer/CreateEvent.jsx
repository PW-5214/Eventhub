import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import eventService from '../../services/eventService';
import EventForm from '../../components/EventForm';
import ErrorMessage from '../../components/ErrorMessage';

const CreateEvent = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCreate = async (formData) => {
    setLoading(true);
    setError('');

    try {
      await eventService.createEvent(formData);
      navigate('/organizer/events');
    } catch (err) {
      const msg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).join(', ')
        : err.response?.data?.message || 'Failed to create event.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Create New Event</h1>
          <p className="page-subtitle">
            Submit your event for administrator review and listing
          </p>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <div className="form-card">
        <EventForm
          onSubmit={handleCreate}
          loading={loading}
          buttonText="Submit Event for Approval"
        />
      </div>
    </div>
  );
};

export default CreateEvent;
