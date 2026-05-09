import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { bookingAPI } from '../utils/api';

const formatDate = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

const validate = (form) => {
  const errs = {};
  if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
  if (!form.email.trim()) errs.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Please enter a valid email';
  if (!form.phone.trim()) errs.phone = 'Phone number is required';
  else if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = 'Enter a valid 10-digit Indian mobile number';
  if (form.notes && form.notes.length > 500) errs.notes = 'Notes cannot exceed 500 characters';
  return errs;
};

export default function Booking() {
  const { expertId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { expert, selectedSlot } = location.state || {};

  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  if (!expert || !selectedSlot) {
    return (
      <div>
        <button className="back-btn" onClick={() => navigate(-1)}>← Go Back</button>
        <div className="alert alert-error">
          No booking details found. Please select an expert and time slot first.
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setApiError('');

    try {
      const res = await bookingAPI.create({
        expertId,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        date: selectedSlot.date,
        timeSlot: selectedSlot.time,
        notes: form.notes.trim(),
      });
      setBookingResult(res.data);
      setSuccess(true);
    } catch (err) {
      if (err.errors) {
        const fieldErrors = {};
        err.errors.forEach(e => { fieldErrors[e.field] = e.message; });
        setErrors(fieldErrors);
      }
      setApiError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div>
        <div className="success-banner">
          <div className="success-icon">✅</div>
          <h2>Booking Confirmed!</h2>
          <p>Your session with <strong>{expert.name}</strong> has been booked.</p>
          <div className="divider" />
          <div className="info-row" style={{ justifyContent: 'center', marginTop: 12 }}>
            <div className="info-item">
              <div className="label">Date</div>
              <div className="value">{formatDate(selectedSlot.date)}</div>
            </div>
            <div className="info-item">
              <div className="label">Time</div>
              <div className="value">{selectedSlot.time}</div>
            </div>
            <div className="info-item">
              <div className="label">Status</div>
              <div className="value">
                <span className="status-badge status-Pending">Pending</span>
              </div>
            </div>
          </div>
          {bookingResult?._id && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
              Booking ID: {bookingResult._id}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <button className="submit-btn" style={{ flex: 1 }} onClick={() => navigate('/my-bookings')}>
            View My Bookings →
          </button>
          <button
            className="submit-btn"
            style={{ flex: 1, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
            onClick={() => navigate('/')}
          >
            Book Another Expert
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button className="back-btn" onClick={() => navigate(-1)}>← Back to Expert</button>

      <div className="detail-layout">
        <div>
          <div className="page-header">
            <h1>Complete Your Booking</h1>
            <p>Fill in your details to book a session with {expert.name}</p>
          </div>

          {apiError && <div className="alert alert-error">{apiError}</div>}

          <form onSubmit={handleSubmit} className="card booking-form" noValidate>
            <div className="selected-slot-info">
              📅 {formatDate(selectedSlot.date)} at {selectedSlot.time} with {expert.name}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Notes / Topics to Discuss</label>
              <textarea
                name="notes"
                className={`form-textarea ${errors.notes ? 'error' : ''}`}
                placeholder="What would you like to discuss in the session? (optional)"
                value={form.notes}
                onChange={handleChange}
                rows={3}
              />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{form.notes.length}/500</span>
              {errors.notes && <span className="field-error">{errors.notes}</span>}
            </div>

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? 'Booking...' : `Confirm Booking — ₹${expert.hourlyRate}`}
            </button>
          </form>
        </div>

        <div className="booking-sidebar">
          <div className="card">
            <div className="section-title" style={{ marginBottom: 12 }}>Booking Summary</div>
            <div className="info-item" style={{ marginBottom: 12 }}>
              <div className="label">Expert</div>
              <div className="value">{expert.name}</div>
            </div>
            <div className="info-item" style={{ marginBottom: 12 }}>
              <div className="label">Category</div>
              <div className="value"><span className="badge">{expert.category}</span></div>
            </div>
            <div className="info-item" style={{ marginBottom: 12 }}>
              <div className="label">Date</div>
              <div className="value">{formatDate(selectedSlot.date)}</div>
            </div>
            <div className="info-item" style={{ marginBottom: 12 }}>
              <div className="label">Time</div>
              <div className="value">{selectedSlot.time}</div>
            </div>
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>
              <span>Total</span>
              <span>₹{expert.hourlyRate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
