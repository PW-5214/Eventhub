import React, { useState, useEffect } from 'react';
import bookingService from '../../services/bookingService';
import DataTable from '../../components/DataTable';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingService.getAdminUsers()
      .then((data) => setUsers(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to fetch users.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading message="Loading registered users..." />;

  const columns = [
    { header: 'ID', accessor: 'id', width: '60px' },
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    {
      header: 'Role',
      render: (row) => (
        <span className={`badge badge-${row.role.toLowerCase()}`}>
          {row.role}
        </span>
      ),
    },
    {
      header: 'Registration Date',
      render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—',
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Registered Users</h1>
          <p className="page-subtitle">List of all administrators, organizers, and attendees</p>
        </div>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <DataTable
        columns={columns}
        data={users}
        emptyMessage="No registered users found."
      />
    </div>
  );
};

export default AdminUsers;
