import React, { useState } from 'react';
import { bookingAPI } from '../utils/api';

const formatDate = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status}`}>
    {{ Pending: '⏳', Confirmed: '✓', Completed: '🎉', Cancelled: '✗' }[status]} {status}
  </span>
);

export default function MyBookings() {
  const [email, setEmail] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchBookings = async (e) => {
    e?.preventDefault();
    if (!emailInput.trim() || !/^\S+@\S+\.\S+$/.test(emailInput)) {
      setError('Please enter a valid email address');
      return;
    }
    setLoading(true);
    setError('');
    setSearched(true);
    setEmail(emailInput.trim().toLowerCase());
    try {
      const res = await bookingAPI.getByEmail(emailInput.trim());
      setBookings(res.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setUpdatingId(id);
    try {
      await bookingAPI.updateStatus(id, 'Cancelled');
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'Cancelled' } : b));
    } catch (err) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Bookings</h1>
        <p>Enter your email to view all your booked sessions</p>
      </div>

      <form onSubmit={fetchBookings} className="email-lookup-form">
        <input
          type="email"
          className="search-input"
          placeholder="Enter your email address..."
          value={emailInput}
          onChange={(e) => { setEmailInput(e.target.value); setError(''); }}
        />
        <button type="submit" className="lookup-btn" disabled={loading}>
          {loading ? 'Loading...' : 'Find Bookings →'}
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {searched && !loading && bookings.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No bookings found</h3>
          <p>No bookings found for <strong>{email}</strong></p>
        </div>
      )}

      {bookings.length > 0 && (
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
            {bookings.length} booking{bookings.length > 1 ? 's' : ''} found for {email}
          </p>
          <div className="bookings-grid">
            {bookings.map(booking => (
              <div key={booking._id} className="booking-card">
                <div className="booking-card-header">
                  <div>
                    <div className="booking-expert-name">
                      {booking.expertId?.name || booking.expertName}
                    </div>
                    {booking.expertId?.category && (
                      <span className="badge" style={{ marginTop: 4, display: 'inline-block' }}>
                        {booking.expertId.category}
                      </span>
                    )}
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="booking-details">
                  <div className="booking-detail-row">
                    <span>📅</span>
                    <strong>{formatDate(booking.date)}</strong> at <strong>{booking.timeSlot}</strong>
                  </div>
                  <div className="booking-detail-row">
                    <span>👤</span> {booking.name} &nbsp;·&nbsp; {booking.phone}
                  </div>
                  {booking.notes && (
                    <div className="booking-detail-row">
                      <span>📝</span> {booking.notes}
                    </div>
                  )}
                  <div className="booking-detail-row" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Booked on {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    &nbsp;· ID: {booking._id}
                  </div>
                </div>

                {booking.status === 'Pending' && (
                  <div style={{ marginTop: 12 }}>
                    <button
                      onClick={() => handleCancel(booking._id)}
                      disabled={updatingId === booking._id}
                      style={{
                        background: 'var(--red-dim)', border: '1px solid rgba(248,113,113,0.2)',
                        color: 'var(--red)', padding: '6px 14px', borderRadius: 6,
                        fontSize: 13, cursor: 'pointer', fontFamily: 'DM Sans'
                      }}
                    >
                      {updatingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
