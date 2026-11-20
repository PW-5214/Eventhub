import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import bookingService from '../../services/bookingService';
import DashboardStats from '../../components/DashboardStats';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, pendingData] = await Promise.all([
        bookingService.getAdminDashboard(),
        bookingService.getAdminPendingEvents(),
      ]);
      setStats(statsData);
      setPendingEvents(pendingData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await bookingService.approveEvent(id);
      setActionSuccess('Event approved successfully.');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve event.');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this event?')) return;
    try {
      await bookingService.rejectEvent(id);
      setActionSuccess('Event rejected.');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject event.');
    }
  };

  if (loading) return <Loading message="Loading Admin Dashboard..." />;

  const statItems = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: '👥' },
    { label: 'Organizers', value: stats?.totalOrganizers || 0, icon: '🏢' },
    { label: 'Attendees', value: stats?.totalAttendees || 0, icon: '🎟️' },
    { label: 'Total Events', value: stats?.totalEvents || 0, icon: '📅' },
    { label: 'Pending Approvals', value: stats?.pendingEvents || 0, icon: '⏳' },
    { label: 'Approved Events', value: stats?.approvedEvents || 0, icon: '✅' },
    { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: '🧾' },
  ];

  const columns = [
    { header: 'Title', accessor: 'title' },
    { header: 'Organizer', render: (row) => row.organizerName || '—' },
    { header: 'Location', accessor: 'location' },
    {
      header: 'Date',
      render: (row) => new Date(row.eventDate).toLocaleDateString(),
    },
    {
      header: 'Capacity',
      render: (row) => `${row.capacity} tickets`,
    },
    {
      header: 'Price',
      render: (row) => Number(row.ticketPrice) === 0 ? 'Free' : `₹${Number(row.ticketPrice).toFixed(2)}`,
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button onClick={() => handleApprove(row.id)} className="btn btn-success btn-xs">
            Approve
          </button>
          <button onClick={() => handleReject(row.id)} className="btn btn-danger btn-xs">
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of platform users, events, and bookings</p>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}

      <DashboardStats stats={statItems} />

      <div className="dashboard-section" style={{ marginTop: '2.5rem' }}>
        <div className="section-header">
          <div>
            <h3>Pending Event Approvals</h3>
            <p className="section-subtitle">Review events submitted by organizers</p>
          </div>
          <Link to="/admin/pending-events" className="btn btn-outline btn-sm">
            View All Pending
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={pendingEvents.slice(0, 5)}
          emptyMessage="No pending events awaiting review."
        />
      </div>
    </div>
  );
};

export default AdminDashboard;
