import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import eventService from '../../services/eventService';
import DashboardStats from '../../components/DashboardStats';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const OrganizerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, eventsData] = await Promise.all([
        eventService.getOrganizerDashboard(),
        eventService.getOrganizerEvents(),
      ]);
      setStats(statsData);
      setEvents(eventsData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load organizer dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await eventService.deleteEvent(id);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete event.');
    }
  };

  if (loading) return <Loading message="Loading Organizer Dashboard..." />;

  const statItems = [
    { label: 'Total Events', value: stats?.totalEvents || 0, icon: '📅' },
    { label: 'Pending Review', value: stats?.pendingEvents || 0, icon: '⏳' },
    { label: 'Approved Events', value: stats?.approvedEvents || 0, icon: '✅' },
    { label: 'Tickets Sold', value: stats?.totalBookings || 0, icon: '🎟️' },
    {
      label: 'Total Revenue',
      value: `₹${Number(stats?.totalRevenue || 0).toFixed(2)}`,
      icon: '💰',
    },
  ];

  const columns = [
    { header: 'Title', accessor: 'title' },
    { header: 'Location', accessor: 'location' },
    {
      header: 'Date',
      render: (row) => new Date(row.eventDate).toLocaleDateString(),
    },
    {
      header: 'Capacity',
      render: (row) => `${row.capacity - row.availableTickets} / ${row.capacity} booked`,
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
          {row.status !== 'APPROVED' && (
            <button onClick={() => handleDelete(row.id)} className="btn btn-danger btn-xs">
              Delete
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
          <h1 className="page-title">Organizer Dashboard</h1>
          <p className="page-subtitle">Track your events and attendee bookings</p>
        </div>
        <Link to="/organizer/create-event" className="btn btn-primary">
          ➕ Create New Event
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <DashboardStats stats={statItems} />

      <div className="dashboard-section" style={{ marginTop: '2.5rem' }}>
        <div className="section-header">
          <div>
            <h3>Your Recent Events</h3>
            <p className="section-subtitle">Manage listings and view ticket sales</p>
          </div>
          <Link to="/organizer/events" className="btn btn-outline btn-sm">
            View All ({events.length})
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={events.slice(0, 5)}
          emptyMessage="You have not created any events yet. Click 'Create New Event' to start!"
        />
      </div>
    </div>
  );
};

export default OrganizerDashboard;
