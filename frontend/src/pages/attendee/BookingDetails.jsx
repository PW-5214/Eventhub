import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import bookingService from '../../services/bookingService';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';

const BookingDetails = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState('');

  const loadBooking = () => {
    setLoading(true);
    bookingService.getBookingById(id)
      .then((data) => setBooking(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load booking details.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingService.cancelBooking(id);
      setCancelSuccess('Booking cancelled successfully.');
      loadBooking();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) return <Loading message="Loading booking details..." />;
  if (!booking) return (
    <div className="container page-container">
      <ErrorMessage message={error || 'Booking not found.'} />
      <Link to="/attendee/bookings" className="btn btn-outline">
        ← Back to My Bookings
      </Link>
    </div>
  );

  return (
    <div className="dashboard-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Booking Confirmation & Receipt</h1>
          <p className="page-subtitle">Reference: <strong>{booking.bookingReference}</strong></p>
        </div>
        <Link to="/attendee/bookings" className="btn btn-outline btn-sm">
          ← Back to Bookings
        </Link>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {cancelSuccess && <div className="alert alert-success">{cancelSuccess}</div>}

      <div className="receipt-card">
        <div className="receipt-header">
          <div>
            <h2>EventHub E-Ticket</h2>
            <p className="text-muted">Issued on {new Date(booking.bookingDate).toLocaleString()}</p>
          </div>
          <span className={`badge badge-${booking.status.toLowerCase()}`} style={{ fontSize: '1rem', padding: '0.4rem 0.8rem' }}>
            {booking.status}
          </span>
        </div>

        <div className="receipt-grid">
          <div className="receipt-item">
            <span className="receipt-label">Event:</span>
            <span className="receipt-value">{booking.eventTitle}</span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Location:</span>
            <span className="receipt-value">{booking.eventLocation}</span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Event Date & Time:</span>
            <span className="receipt-value">{new Date(booking.eventDate).toLocaleString()}</span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Attendee Name:</span>
            <span className="receipt-value">{booking.attendeeName}</span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Attendee Email:</span>
            <span className="receipt-value">{booking.attendeeEmail}</span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Tickets Quantity:</span>
            <span className="receipt-value">{booking.quantity}</span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Price per Ticket:</span>
            <span className="receipt-value">
              {Number(booking.ticketPrice) === 0 ? 'Free' : `₹${Number(booking.ticketPrice).toFixed(2)}`}
            </span>
          </div>

          <div className="receipt-item">
            <span className="receipt-label">Check-In Status:</span>
            <span className="receipt-value">
              {booking.checkedIn
                ? `✅ Checked In (${new Date(booking.checkedInAt).toLocaleString()})`
                : 'Not Checked In'}
            </span>
          </div>

          <div className="receipt-item" style={{ borderTop: '2px dashed #e2e8f0', paddingTop: '1rem' }}>
            <span className="receipt-label" style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Total Amount Paid:</span>
            <span className="receipt-value" style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--primary)' }}>
              ₹{Number(booking.totalAmount).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="receipt-footer">
          {booking.status === 'CONFIRMED' && (
            <button onClick={handleCancel} className="btn btn-danger">
              Cancel Booking
            </button>
          )}
          <button onClick={() => window.print()} className="btn btn-outline">
            🖨️ Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;
