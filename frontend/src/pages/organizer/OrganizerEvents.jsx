import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import eventService from '../../services/eventService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const OrganizerEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadEvents = () => {
    setLoading(true);
    eventService.getOrganizerEvents()
      .then((data) => setEvents(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load events.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await eventService.deleteEvent(id);
      setSuccess('Event deleted successfully.');
      loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete event.');
    }
  };

  if (loading) return <Loading message="Loading your events..." />;

  const columns = [
    { header: 'Title', accessor: 'title' },
    { header: 'Location', accessor: 'location' },
    {
      header: 'Event Date',
      render: (row) => new Date(row.eventDate).toLocaleString(),
    },
    {
      header: 'Price',
      render: (row) => Number(row.ticketPrice) === 0 ? 'Free' : `₹${Number(row.ticketPrice).toFixed(2)}`,
    },
    {
      header: 'Tickets Sold',
      render: (row) => `${row.capacity - row.availableTickets} / ${row.capacity}`,
    },
    {
      header: 'Status',
      render: (row) => (
        <span className={`badge badge-${row.status.toLowerCase()}`}>
          {row.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <Link to={`/organizer/events/${row.id}/attendees`} className="btn btn-outline btn-xs">
            Attendees
          </Link>
          <Link to={`/organizer/edit-event/${row.id}`} className="btn btn-secondary btn-xs">
            Edit
          </Link>
          {row.status !== 'APPROVED' ? (
            <button onClick={() => handleDelete(row.id)} className="btn btn-danger btn-xs">
              Delete
            </button>
          ) : (
            <span className="text-muted" style={{ fontSize: '0.8rem', alignSelf: 'center' }}>
              (Live)
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Events</h1>
          <p className="page-subtitle">All events you have submitted to EventHub</p>
        </div>
        <Link to="/organizer/create-event" className="btn btn-primary">
          ➕ Create New Event
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {success && <div className="alert alert-success">{success}</div>}

      <DataTable
        columns={columns}
        data={events}
        emptyMessage="You have not created any events yet."
      />
    </div>
  );
};

export default OrganizerEvents;
