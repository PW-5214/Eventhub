import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import eventService from '../services/eventService';
import EventCard from '../components/EventCard';
import Loading from '../components/Loading';

const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialTitle = searchParams.get('title') || '';
  const initialLocation = searchParams.get('location') || '';

  const [title, setTitle] = useState(initialTitle);
  const [location, setLocation] = useState(initialLocation);

  const fetchEvents = (t, l) => {
    setLoading(true);
    const params = {};
    if (t) params.title = t;
    if (l) params.location = l;

    eventService.getApprovedEvents(params)
      .then((data) => setEvents(data))
      .catch((err) => console.error('Failed to load events', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchEvents(initialTitle, initialLocation);
  }, [searchParams]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const nextParams = {};
    if (title.trim()) nextParams.title = title.trim();
    if (location.trim()) nextParams.location = location.trim();
    setSearchParams(nextParams);
  };

  const handleClear = () => {
    setTitle('');
    setLocation('');
    setSearchParams({});
  };

  return (
    <div className="container page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Events</h1>
          <p className="page-subtitle">Find and book verified events happening near you</p>
        </div>
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleFilterSubmit} className="filters-bar">
        <div className="filter-input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search by event title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="filter-input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Filter by city / location..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Filter
        </button>
        {(title || location) && (
          <button type="button" onClick={handleClear} className="btn btn-outline">
            Clear
          </button>
        )}
      </form>

      {/* Events Grid */}
      {loading ? (
        <Loading message="Fetching events..." />
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No matching events found</h3>
          <p>Try adjusting your title or location keywords.</p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
