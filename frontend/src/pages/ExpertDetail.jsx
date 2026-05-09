import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expertAPI } from '../utils/api';
import { useSocket } from '../context/SocketContext';

const formatDate = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};

export default function ExpertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();

  const [expert, setExpert] = useState(null);
  const [slotsByDate, setSlotsByDate] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    const fetchExpert = async () => {
      setLoading(true);
      try {
        const res = await expertAPI.getById(id);
        setExpert(res.data);
        setSlotsByDate(res.data.slotsByDate || {});
      } catch (err) {
        setError(err.message || 'Failed to load expert details');
      } finally {
        setLoading(false);
      }
    };
    fetchExpert();
  }, [id]);

  // Real-time socket updates
  useEffect(() => {
    if (!socket || !id) return;

    socket.emit('join_expert_room', id);

    const handleSlotBooked = ({ expertId, date, timeSlot }) => {
      if (expertId !== id) return;
      setSlotsByDate(prev => {
        const updated = { ...prev };
        if (updated[date]) {
          updated[date] = updated[date].map(slot =>
            slot.time === timeSlot ? { ...slot, isBooked: true } : slot
          );
        }
        return updated;
      });
      // Deselect if the slot we had selected just got booked
      setSelectedSlot(prev => {
        if (prev && prev.date === date && prev.time === timeSlot) return null;
        return prev;
      });
    };

    const handleSlotFreed = ({ expertId, date, timeSlot }) => {
      if (expertId !== id) return;
      setSlotsByDate(prev => {
        const updated = { ...prev };
        if (updated[date]) {
          updated[date] = updated[date].map(slot =>
            slot.time === timeSlot ? { ...slot, isBooked: false } : slot
          );
        }
        return updated;
      });
    };

    socket.on('slot_booked', handleSlotBooked);
    socket.on('slot_freed', handleSlotFreed);

    return () => {
      socket.emit('leave_expert_room', id);
      socket.off('slot_booked', handleSlotBooked);
      socket.off('slot_freed', handleSlotFreed);
    };
  }, [socket, id]);

  const handleBook = () => {
    if (!selectedSlot) return;
    navigate(`/booking/${id}`, {
      state: { expert, selectedSlot }
    });
  };

  if (loading) return (
    <div>
      <div style={{ height: 200, borderRadius: 12 }} className="skeleton" />
    </div>
  );

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!expert) return null;

  return (
    <div>
      <button className="back-btn" onClick={() => navigate(-1)}>← Back to Experts</button>

      <div className="detail-layout">
        {/* Left: Expert info + slots */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="detail-header">
              <div className="detail-avatar">
                {expert.avatar
                  ? <img src={expert.avatar} alt={expert.name} />
                  : <div className="expert-avatar-placeholder">{expert.name[0]}</div>
                }
              </div>
              <div>
                <div className="detail-name">{expert.name}</div>
                <span className="badge">{expert.category}</span>
                <div className="detail-rating" style={{ marginTop: 8 }}>
                  <span className="star">★</span> {expert.rating.toFixed(1)} &nbsp;·&nbsp;
                  📅 {expert.experience} years exp &nbsp;·&nbsp;
                  💰 ₹{expert.hourlyRate}/hr
                </div>
              </div>
            </div>

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{expert.bio}</p>

            <div className="skills-list">
              {expert.skills?.map(s => <span key={s} className="skill-tag">{s}</span>)}
            </div>
          </div>

          <div className="card">
            <div className="section-title">
              <span className="live-dot" /> Available Time Slots
            </div>
            <div className="realtime-notice">
              <span>🔴</span> Slots update in real-time — no need to refresh
            </div>

            {Object.keys(slotsByDate).length === 0 ? (
              <div className="empty-state" style={{ padding: '30px 0' }}>
                <div className="empty-icon">📅</div>
                <h3>No slots available</h3>
                <p>Check back later for new availability</p>
              </div>
            ) : (
              Object.entries(slotsByDate).map(([date, slots]) => (
                <div key={date} className="date-group">
                  <div className="date-label">{formatDate(date)}</div>
                  <div className="slots-grid">
                    {slots.map(slot => (
                      <button
                        key={slot._id}
                        className={`slot-btn ${slot.isBooked ? 'booked' : ''} ${selectedSlot?.time === slot.time && selectedSlot?.date === date ? 'selected' : ''}`}
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlot({ date, time: slot.time })}
                        title={slot.isBooked ? 'Already booked' : `Select ${slot.time}`}
                      >
                        {slot.time}
                        {slot.isBooked && ' ✗'}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Booking sidebar */}
        <div className="booking-sidebar">
          <div className="card">
            <div className="rate-display">₹{expert.hourlyRate} <span>/ session</span></div>
            <div className="divider" />

            {selectedSlot ? (
              <div className="selected-slot-info">
                ✓ {formatDate(selectedSlot.date)} at {selectedSlot.time}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
                Select a time slot to continue
              </p>
            )}

            <button className="book-btn" onClick={handleBook} disabled={!selectedSlot}>
              {selectedSlot ? 'Continue to Book →' : 'Select a Slot First'}
            </button>

            <div className="divider" />
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              <div>✓ Instant confirmation</div>
              <div>✓ Secure booking</div>
              <div>✓ Cancel anytime</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
