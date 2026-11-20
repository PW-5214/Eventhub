import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import eventService from '../../services/eventService';
import EventForm from '../../components/EventForm';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    eventService.getEventById(id)
      .then((data) => setEvent(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load event.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (formData) => {
    setSaving(true);
    setError('');

    try {
      await eventService.updateEvent(id, formData);
      navigate('/organizer/events');
    } catch (err) {
      const msg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).join(', ')
        : err.response?.data?.message || 'Failed to update event.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading message="Loading event details..." />;

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Event</h1>
          <p className="page-subtitle">Update event details and capacity settings</p>
        </div>
        <Link to="/organizer/events" className="btn btn-outline btn-sm">
          ← Back to Events
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <div className="form-card">
        <EventForm
          initialData={event}
          onSubmit={handleUpdate}
          loading={saving}
          buttonText="Save Changes"
        />
      </div>
    </div>
  );
};

export default EditEvent;
