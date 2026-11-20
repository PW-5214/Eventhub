import React, { useState, useEffect } from 'react';
import bookingService from '../../services/bookingService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const AdminPendingEvents = () => {
  const [pendingEvents, setPendingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadPending = () => {
    setLoading(true);
    bookingService.getAdminPendingEvents()
      .then((data) => setPendingEvents(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load pending events.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleApprove = async (id) => {
    setError('');
    setSuccess('');
    try {
      await bookingService.approveEvent(id);
      setSuccess('Event approved successfully.');
      loadPending();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve event.');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this event?')) return;
    setError('');
    setSuccess('');
    try {
      await bookingService.rejectEvent(id);
      setSuccess('Event rejected.');
      loadPending();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject event.');
    }
  };

  if (loading) return <Loading message="Loading pending events..." />;

  const columns = [
    { header: 'ID', accessor: 'id', width: '50px' },
    { header: 'Title', accessor: 'title' },
    { header: 'Organizer', render: (row) => `${row.organizerName} (${row.organizerEmail})` },
    { header: 'Location', accessor: 'location' },
    {
      header: 'Event Date',
      render: (row) => new Date(row.eventDate).toLocaleString(),
    },
    {
      header: 'Capacity',
      render: (row) => `${row.capacity} seats`,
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
          <h1 className="page-title">Pending Event Approvals</h1>
          <p className="page-subtitle">Review event submissions before making them public</p>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {success && <div className="alert alert-success">{success}</div>}

      <DataTable
        columns={columns}
        data={pendingEvents}
        emptyMessage="No pending events requiring approval."
      />
    </div>
  );
};

export default AdminPendingEvents;
