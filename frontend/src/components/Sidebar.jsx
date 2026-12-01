import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h4>{user.role} PORTAL</h4>
        <p className="sidebar-subtext">{user.name}</p>
      </div>

      <nav className="sidebar-nav">
        {user.role === 'ADMIN' && (
          <>
            <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              📊 Overview
            </NavLink>
            <NavLink to="/admin/pending-events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              ⏳ Pending Approvals
            </NavLink>
            <NavLink to="/admin/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              📅 All Events
            </NavLink>
            <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              👥 Manage Users
            </NavLink>
            <NavLink to="/admin/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              🎟️ All Bookings
            </NavLink>
            <NavLink to="/admin/verify-ticket" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              ✅ Verify Ticket
            </NavLink>
          </>
        )}

        {user.role === 'ORGANIZER' && (
          <>
            <NavLink to="/organizer" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              📊 Overview
            </NavLink>
            <NavLink to="/organizer/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              📅 My Events
            </NavLink>
            <NavLink to="/organizer/create-event" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              ➕ Create Event
            </NavLink>
            <NavLink to="/organizer/verify-ticket" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              ✅ Verify Ticket
            </NavLink>
          </>
        )}

        {user.role === 'ATTENDEE' && (
          <>
            <NavLink to="/attendee" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              📊 Dashboard
            </NavLink>
            <NavLink to="/attendee/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              🎟️ My Bookings
            </NavLink>
            <NavLink to="/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              🔍 Browse Events
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
