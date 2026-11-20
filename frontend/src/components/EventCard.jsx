import React from 'react';
import { Link } from 'react-router-dom';

const EventCard = ({ event }) => {
  const formatDate = (dateString) => {
    try {
      const options = { dateStyle: 'medium', timeStyle: 'short' };
      return new Date(dateString).toLocaleString(undefined, options);
    } catch {
      return dateString;
    }
  };

  const isSoldOut = event.availableTickets <= 0;

  return (
    <div className="event-card">
      <div className="event-card-header">
        <span className="event-location-tag">📍 {event.location}</span>
        {event.status && event.status !== 'APPROVED' && (
          <span className={`badge badge-${event.status.toLowerCase()}`}>
            {event.status}
          </span>
        )}
      </div>

      <div className="event-card-body">
        <h3 className="event-title">{event.title}</h3>
        <p className="event-description">
          {event.description?.length > 110
            ? `${event.description.substring(0, 110)}...`
            : event.description}
        </p>

        <div className="event-meta">
          <div className="meta-item">
            <span className="meta-label">Date & Time:</span>
            <span className="meta-value">{formatDate(event.eventDate)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Tickets Left:</span>
            <span className={`meta-value ${isSoldOut ? 'text-danger' : 'text-success'}`}>
              {isSoldOut ? 'Sold Out' : `${event.availableTickets} / ${event.capacity}`}
            </span>
          </div>
        </div>
      </div>

      <div className="event-card-footer">
        <div className="event-price">
          <span className="price-label">Price:</span>
          <span className="price-amount">
            {Number(event.ticketPrice) === 0 ? 'Free' : `₹${Number(event.ticketPrice).toFixed(2)}`}
          </span>
        </div>

        <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
