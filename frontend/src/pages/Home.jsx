import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import eventService from '../services/eventService';
import EventCard from '../components/EventCard';
import Loading from '../components/Loading';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    eventService.getApprovedEvents()
      .then((data) => setEvents(data.slice(0, 6))) // Show first 6 featured
      .catch((err) => console.error('Failed to load featured events', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (search.trim()) query.append('title', search.trim());
    if (location.trim()) query.append('location', location.trim());
    navigate(`/events?${query.toString()}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <h1 className="hero-title">
            Discover, Experience & Book <br />
            <span>Memorable Events</span>
          </h1>
          <p className="hero-subtitle">
            From technical summits and business workshops to music concerts and local meetups.
            Reserve your tickets instantly with EventHub.
          </p>

          <form onSubmit={handleSearchSubmit} className="search-box">
            <div className="search-field">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by event title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="search-field">
              <span className="search-icon">📍</span>
              <input
                type="text"
                placeholder="City or location..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Find Events
            </button>
          </form>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="section features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">🛡️</div>
              <h3>Verified Events</h3>
              <p>Every event is reviewed and approved by administrators before listing.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <h3>Instant Booking</h3>
              <p>Seamless real-time ticket reservations with immediate booking references.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h3>Organizer Tools</h3>
              <p>Comprehensive dashboard to submit, track, and manage attendee bookings.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="section featured-events-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Upcoming Approved Events</h2>
              <p className="section-subtitle">Reserve tickets for popular upcoming events</p>
            </div>
            <Link to="/events" className="btn btn-outline">
              View All Events →
            </Link>
          </div>

          {loading ? (
            <Loading message="Loading events..." />
          ) : events.length === 0 ? (
            <div className="empty-state">
              <h3>No events listed right now</h3>
              <p>Check back soon or register as an organizer to post the first event!</p>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Create an Account
              </Link>
            </div>
          ) : (
            <div className="events-grid">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
