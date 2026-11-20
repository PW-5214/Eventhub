import React, { useState, useEffect } from 'react';
import bookingService from '../../services/bookingService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingService.getAdminBookings()
      .then((data) => setBookings(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading message="Loading all bookings..." />;

  const columns = [
    { header: 'Reference', accessor: 'bookingReference' },
    { header: 'Event', accessor: 'eventTitle' },
    { header: 'Attendee', render: (row) => `${row.attendeeName} (${row.attendeeEmail})` },
    { header: 'Qty', accessor: 'quantity', width: '60px' },
    {
      header: 'Total Amount',
      render: (row) => `₹${Number(row.totalAmount).toFixed(2)}`,
    },
    {
      header: 'Booking Date',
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
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Ticket Bookings</h1>
          <p className="page-subtitle">Full transaction record of platform bookings</p>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <DataTable
        columns={columns}
        data={bookings}
        emptyMessage="No bookings have been made yet."
      />
    </div>
  );
};

export default AdminBookings;
