import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import bookingService from '../../services/bookingService';
import eventService from '../../services/eventService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const EventAttendees = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      eventService.getEventById(id),
      bookingService.getEventBookings(id),
    ])
      .then(([eventData, bookingsData]) => {
        setEvent(eventData);
        setBookings(bookingsData);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load attendees.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading message="Loading attendees..." />;

  const confirmedBookings = bookings.filter((b) => b.status === 'CONFIRMED');
  const totalTicketsSold = confirmedBookings.reduce((sum, b) => sum + b.quantity, 0);
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);

  const columns = [
    { header: 'Reference', accessor: 'bookingReference' },
    { header: 'Attendee Name', accessor: 'attendeeName' },
    { header: 'Email', accessor: 'attendeeEmail' },
    { header: 'Tickets', accessor: 'quantity', width: '70px' },
    {
      header: 'Total Paid',
      render: (row) => `₹${Number(row.totalAmount).toFixed(2)}`,
    },
    {
      header: 'Booked Date',
      render: (row) => new Date(row.bookingDate).toLocaleString(),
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
      header: 'Check-In',
      render: (row) => (
        row.checkedIn
          ? <span className="badge badge-approved">Checked In</span>
          : <span className="badge badge-pending">Pending</span>
      ),
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Event Attendees</h1>
          <p className="page-subtitle">
            Attendee list for: <strong>{event?.title}</strong>
          </p>
        </div>
        <Link to="/organizer/events" className="btn btn-outline btn-sm">
          ← Back to Events
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      {/* Summary KPI Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-icon">🎟️</div>
          <div className="stat-content">
            <span className="stat-value">{totalTicketsSold} / {event?.capacity}</span>
            <span className="stat-label">Tickets Sold</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-value">{confirmedBookings.length}</span>
            <span className="stat-label">Confirmed Bookings</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <span className="stat-value">₹{totalRevenue.toFixed(2)}</span>
            <span className="stat-label">Total Revenue</span>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={bookings}
        emptyMessage="No attendees have booked tickets for this event yet."
      />
    </div>
  );
};

export default EventAttendees;
