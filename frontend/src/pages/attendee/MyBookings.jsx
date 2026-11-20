import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import bookingService from '../../services/bookingService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBookings = () => {
    setLoading(true);
    bookingService.getMyBookings()
      .then((data) => setBookings(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load bookings.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking? This will restore ticket capacity for other attendees.')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await bookingService.cancelBooking(id);
      setSuccess('Booking cancelled successfully.');
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) return <Loading message="Loading your bookings..." />;

  const columns = [
    { header: 'Reference', accessor: 'bookingReference' },
    { header: 'Event Title', accessor: 'eventTitle' },
    { header: 'Location', accessor: 'eventLocation' },
    {
      header: 'Event Date',
      render: (row) => new Date(row.eventDate).toLocaleString(),
    },
    { header: 'Qty', accessor: 'quantity', width: '50px' },
    {
      header: 'Total Paid',
      render: (row) => `₹${Number(row.totalAmount).toFixed(2)}`,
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
          <Link to={`/attendee/bookings/${row.id}`} className="btn btn-outline btn-xs">
            View
          </Link>
          {row.status === 'CONFIRMED' && (
            <button onClick={() => handleCancel(row.id)} className="btn btn-danger btn-xs">
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">Track, view receipts, and manage your booked events</p>
        </div>
        <Link to="/events" className="btn btn-primary">
          🔍 Browse Events
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {success && <div className="alert alert-success">{success}</div>}

      <DataTable
        columns={columns}
        data={bookings}
        emptyMessage="You don't have any bookings yet. Browse events and book your tickets!"
      />
    </div>
  );
};

export default MyBookings;
