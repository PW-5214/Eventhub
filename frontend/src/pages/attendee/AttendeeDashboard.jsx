import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import bookingService from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import DashboardStats from '../../components/DashboardStats';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const AttendeeDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingService.getMyBookings()
      .then((data) => setBookings(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading message="Loading Attendee Dashboard..." />;

  const confirmedBookings = bookings.filter((b) => b.status === 'CONFIRMED');
  const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED');
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.quantity, 0);

  const stats = [
    { label: 'Total Bookings', value: bookings.length, icon: '🧾' },
    { label: 'Active Bookings', value: confirmedBookings.length, icon: '✅' },
    { label: 'Total Tickets Reserved', value: totalTickets, icon: '🎟️' },
    { label: 'Cancelled Bookings', value: cancelledBookings.length, icon: '❌' },
  ];

  const columns = [
    { header: 'Reference', accessor: 'bookingReference' },
    { header: 'Event', accessor: 'eventTitle' },
    {
      header: 'Event Date',
      render: (row) => new Date(row.eventDate).toLocaleDateString(),
    },
    { header: 'Qty', accessor: 'quantity', width: '60px' },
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
        <Link to={`/attendee/bookings/${row.id}`} className="btn btn-outline btn-xs">
          View Receipt
        </Link>
      ),
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name}!</h1>
          <p className="page-subtitle">Manage your ticket bookings and discover upcoming events</p>
        </div>
        <Link to="/events" className="btn btn-primary">
          🔍 Find More Events
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <DashboardStats stats={stats} />

      <div className="dashboard-section" style={{ marginTop: '2.5rem' }}>
        <div className="section-header">
          <div>
            <h3>Your Recent Bookings</h3>
            <p className="section-subtitle">Overview of your ticket reservations</p>
          </div>
          <Link to="/attendee/bookings" className="btn btn-outline btn-sm">
            View All ({bookings.length})
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={bookings.slice(0, 5)}
          emptyMessage="You have not booked any event tickets yet."
        />
      </div>
    </div>
  );
};

export default AttendeeDashboard;
