import React, { useState, useEffect } from 'react';
import bookingService from '../../services/bookingService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingService.getAdminAllEvents()
      .then((data) => setEvents(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load events.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading message="Loading events..." />;

  const columns = [
    { header: 'ID', accessor: 'id', width: '50px' },
    { header: 'Title', accessor: 'title' },
    { header: 'Organizer', render: (row) => row.organizerName || '—' },
    { header: 'Location', accessor: 'location' },
    {
      header: 'Date',
      render: (row) => new Date(row.eventDate).toLocaleDateString(),
    },
    {
      header: 'Price',
      render: (row) => Number(row.ticketPrice) === 0 ? 'Free' : `₹${Number(row.ticketPrice).toFixed(2)}`,
    },
    {
      header: 'Capacity',
      render: (row) => `${row.availableTickets} / ${row.capacity}`,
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
          <h1 className="page-title">All Events</h1>
          <p className="page-subtitle">Complete directory of submitted events</p>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <DataTable
        columns={columns}
        data={events}
        emptyMessage="No events found in the database."
      />
    </div>
  );
};

export default AdminEvents;
