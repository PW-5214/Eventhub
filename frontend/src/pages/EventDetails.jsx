import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import eventService from '../services/eventService';
import bookingService from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    eventService.getEventById(id)
      .then((data) => setEvent(data))
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load event details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user.role !== 'ATTENDEE' && user.role !== 'ADMIN') {
      setError('Only attendees can book tickets for events.');
      return;
    }

    if (quantity < 1 || quantity > event.availableTickets) {
      setError(`Please select between 1 and ${event.availableTickets} tickets.`);
      return;
    }

    try {
      setBookingLoading(true);
      const booking = await bookingService.bookTicket({
        eventId: event.id,
        quantity: parseInt(quantity, 10),
      });
      setSuccess(`Booking confirmed successfully! Booking Ref: ${booking.bookingReference}`);
      // Refresh event details to reflect updated capacity
      const updated = await eventService.getEventById(id);
      setEvent(updated);
      setQuantity(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString(undefined, {
        dateStyle: 'full',
        timeStyle: 'short',
      });
    } catch {
      return dateString;
    }
  };

  if (loading) return <Loading message="Loading event details..." />;
  if (!event) return (
    <div className="container page-container">
      <ErrorMessage message={error || 'Event not found.'} />
      <Link to="/events" className="btn btn-outline" style={{ marginTop: '1rem' }}>
        ← Back to Events
      </Link>
    </div>
  );

  const totalAmount = (Number(event.ticketPrice) * Number(quantity)).toFixed(2);
  const isSoldOut = event.availableTickets <= 0;

  return (
    <div className="container page-container">
      <Link to="/events" className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
        ← Back to Events
      </Link>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {success && <div className="alert alert-success">{success}</div>}

      <div className="event-details-layout">
        {/* Main Details */}
        <div className="event-details-main">
          <div className="event-details-header">
            <span className="badge badge-approved">Approved Event</span>
            <h1 className="event-title-lg">{event.title}</h1>
            <p className="event-meta-text">📍 {event.location}</p>
          </div>

          <div className="event-info-box">
            <div className="info-item">
              <span className="info-label">📅 Date & Time</span>
              <span className="info-value">{formatDate(event.eventDate)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">👤 Organizer</span>
              <span className="info-value">{event.organizerName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">🎟️ Tickets Available</span>
              <span className={`info-value ${isSoldOut ? 'text-danger' : 'text-success'}`}>
                {isSoldOut ? 'Sold Out' : `${event.availableTickets} of ${event.capacity} left`}
              </span>
            </div>
          </div>

          <div className="event-description-section">
            <h3>About This Event</h3>
            <p style={{ whiteSpace: 'pre-line', lineHeight: '1.7' }}>{event.description}</p>
          </div>
        </div>

        {/* Booking Card */}
        <div className="booking-card">
          <h3 className="booking-card-title">Book Tickets</h3>
          <div className="booking-price-row">
            <span className="text-muted">Price per ticket:</span>
            <span className="price-tag">
              {Number(event.ticketPrice) === 0 ? 'Free' : `₹${Number(event.ticketPrice).toFixed(2)}`}
            </span>
          </div>

          {isSoldOut ? (
            <div className="alert alert-warning" style={{ marginTop: '1rem' }}>
              This event is completely sold out.
            </div>
          ) : (
            <form onSubmit={handleBooking} className="booking-form">
              <div className="form-group">
                <label className="form-label" htmlFor="ticketQuantity">
                  Number of Tickets:
                </label>
                <input
                  id="ticketQuantity"
                  type="number"
                  min="1"
                  max={event.availableTickets}
                  className="form-control"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  disabled={bookingLoading}
                />
              </div>

              <div className="total-calculation-box">
                <div className="calc-row">
                  <span>Tickets ({quantity}x):</span>
                  <span>₹{totalAmount}</span>
                </div>
                <div className="calc-row total-row">
                  <strong>Total Amount:</strong>
                  <strong>₹{totalAmount}</strong>
                </div>
              </div>

              {!isAuthenticated ? (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                    Please login as an attendee to complete your booking.
                  </p>
                  <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                    Login to Book
                  </Link>
                </div>
              ) : user.role === 'ORGANIZER' ? (
                <div className="alert alert-warning" style={{ fontSize: '0.85rem' }}>
                  Organizers cannot book tickets. Please use an Attendee account.
                </div>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '1rem' }}
                  disabled={bookingLoading}
                >
                  {bookingLoading ? 'Processing Booking...' : `Confirm Booking (₹${totalAmount})`}
                </button>
              )}
            </form>
          )}

          {success && (
            <Link to="/attendee/bookings" className="btn btn-outline" style={{ width: '100%', marginTop: '0.75rem' }}>
              View My Bookings →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
