import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminEvents from './pages/admin/AdminEvents';
import AdminPendingEvents from './pages/admin/AdminPendingEvents';
import AdminBookings from './pages/admin/AdminBookings';

// Organizer Pages
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import OrganizerEvents from './pages/organizer/OrganizerEvents';
import CreateEvent from './pages/organizer/CreateEvent';
import EditEvent from './pages/organizer/EditEvent';
import EventAttendees from './pages/organizer/EventAttendees';
import VerifyTicket from './pages/organizer/VerifyTicket';

// Attendee Pages
import AttendeeDashboard from './pages/attendee/AttendeeDashboard';
import MyBookings from './pages/attendee/MyBookings';
import BookingDetails from './pages/attendee/BookingDetails';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-wrapper">
          <Navbar />
          <div className="app-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<EventDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Admin Protected Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="pending-events" element={<AdminPendingEvents />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="verify-ticket" element={<VerifyTicket />} />
              </Route>

              {/* Organizer Protected Routes */}
              <Route
                path="/organizer"
                element={
                  <ProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<OrganizerDashboard />} />
                <Route path="events" element={<OrganizerEvents />} />
                <Route path="create-event" element={<CreateEvent />} />
                <Route path="edit-event/:id" element={<EditEvent />} />
                <Route path="events/:id/attendees" element={<EventAttendees />} />
                <Route path="verify-ticket" element={<VerifyTicket />} />
              </Route>

              {/* Attendee Protected Routes */}
              <Route
                path="/attendee"
                element={
                  <ProtectedRoute allowedRoles={['ATTENDEE', 'ADMIN']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AttendeeDashboard />} />
                <Route path="bookings" element={<MyBookings />} />
                <Route path="bookings/:id" element={<BookingDetails />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
