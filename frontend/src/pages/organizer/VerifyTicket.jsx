import React, { useState } from 'react';
import bookingService from '../../services/bookingService';
import ErrorMessage from '../../components/ErrorMessage';

const VerifyTicket = () => {
  const [reference, setReference] = useState('');
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!reference.trim()) {
      setError('Please enter a booking reference.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setTicket(null);

    try {
      const data = await bookingService.verifyTicket(reference.trim());
      setTicket(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Ticket could not be verified.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!ticket) return;
    setCheckingIn(true);
    setError('');
    setSuccess('');

    try {
      const updated = await bookingService.checkInTicket(ticket.bookingReference);
      setTicket(updated);
      setSuccess('Attendee checked in successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check in ticket.');
    } finally {
      setCheckingIn(false);
    }
  };

  const renderStatusBanner = () => {
    if (!ticket) return null;

    if (ticket.status === 'CANCELLED') {
      return (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
          <strong>INVALID / CANCELLED TICKET</strong> — This booking was cancelled and cannot be used for entry.
        </div>
      );
    }

    if (ticket.checkedIn) {
      return (
        <div className="alert alert-warning" style={{ marginBottom: '1.5rem', backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '1rem', borderRadius: '8px' }}>
          <strong>ALREADY CHECKED IN</strong> — Checked in on {new Date(ticket.checkedInAt).toLocaleString()}.
        </div>
      );
    }

    return (
      <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
        <strong>VALID TICKET</strong> — Confirmed booking ready for check-in.
      </div>
    );
  };

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Ticket Verification & Check-In</h1>
          <p className="page-subtitle">Verify attendee booking references and mark tickets as checked in at the venue.</p>
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', maxWidth: '640px' }}>
        <form onSubmit={handleVerify} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Enter Booking Reference (e.g. BK-173...)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            style={{ flex: 1, minWidth: '240px' }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Ticket'}
          </button>
        </form>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {success && <div className="alert alert-success">{success}</div>}

      {ticket && (
        <div className="receipt-card" style={{ maxWidth: '640px' }}>
          {renderStatusBanner()}

          <div className="receipt-header">
            <div>
              <h2>{ticket.eventTitle}</h2>
              <p className="text-muted">Ref: <strong>{ticket.bookingReference}</strong></p>
            </div>
            <span className={`badge badge-${ticket.status.toLowerCase()}`}>
              {ticket.status}
            </span>
          </div>

          <div className="receipt-grid">
            <div className="receipt-item">
              <span className="receipt-label">Attendee Name:</span>
              <span className="receipt-value">{ticket.attendeeName}</span>
            </div>
            <div className="receipt-item">
              <span className="receipt-label">Attendee Email:</span>
              <span className="receipt-value">{ticket.attendeeEmail}</span>
            </div>
            <div className="receipt-item">
              <span className="receipt-label">Event Location:</span>
              <span className="receipt-value">{ticket.eventLocation}</span>
            </div>
            <div className="receipt-item">
              <span className="receipt-label">Event Date:</span>
              <span className="receipt-value">{new Date(ticket.eventDate).toLocaleString()}</span>
            </div>
            <div className="receipt-item">
              <span className="receipt-label">Tickets Quantity:</span>
              <span className="receipt-value">{ticket.quantity}</span>
            </div>
            <div className="receipt-item">
              <span className="receipt-label">Total Amount:</span>
              <span className="receipt-value">₹{Number(ticket.totalAmount).toFixed(2)}</span>
            </div>
            <div className="receipt-item">
              <span className="receipt-label">Check-In Status:</span>
              <span className="receipt-value">
                {ticket.checkedIn
                  ? `Checked In (${new Date(ticket.checkedInAt).toLocaleString()})`
                  : 'Not Checked In'}
              </span>
            </div>
          </div>

          {ticket.status === 'CONFIRMED' && !ticket.checkedIn && (
            <div className="receipt-footer">
              <button
                onClick={handleCheckIn}
                className="btn btn-primary"
                disabled={checkingIn}
              >
                {checkingIn ? 'Checking In...' : '✅ Confirm Check-In'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyTicket;
