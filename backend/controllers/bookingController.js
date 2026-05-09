const Booking = require('../models/Booking');
const Expert = require('../models/Expert');

// POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { expertId, name, email, phone, date, timeSlot, notes } = req.body;

    // Atomic findOneAndUpdate — prevents race condition without needing transactions
    // Only matches if isBooked is false, and flips it to true in one DB operation
    const updatedExpert = await Expert.findOneAndUpdate(
      {
        _id: expertId,
        'availableSlots.date': date,
        'availableSlots.time': timeSlot,
        'availableSlots.isBooked': false,
      },
      {
        $set: { 'availableSlots.$.isBooked': true },
      },
      { new: true }
    );

    if (!updatedExpert) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked or unavailable. Please choose another slot.',
      });
    }

    // Create the booking record
    const booking = await Booking.create({
      expertId,
      expertName: updatedExpert.name,
      name,
      email,
      phone,
      date,
      timeSlot,
      notes: notes || '',
      status: 'Pending',
    });

    // Link bookingId back to the slot
    await Expert.updateOne(
      { _id: expertId, 'availableSlots.date': date, 'availableSlots.time': timeSlot },
      { $set: { 'availableSlots.$.bookingId': booking._id } }
    );

    // Emit real-time update to all clients viewing this expert
    const io = req.app.get('io');
    io.to(`expert_${expertId}`).emit('slot_booked', {
      expertId,
      date,
      timeSlot,
      bookingId: booking._id,
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully!',
      data: booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This time slot was just booked by someone else. Please choose another slot.',
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/bookings?email=
const getBookingsByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const bookings = await Booking.find({ email: email.toLowerCase().trim() })
      .sort({ createdAt: -1 })
      .populate('expertId', 'name category avatar');

    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/bookings/:id/status
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // If cancelled, free up the slot
    if (status === 'Cancelled') {
      await Expert.updateOne(
        {
          _id: booking.expertId,
          'availableSlots.date': booking.date,
          'availableSlots.time': booking.timeSlot,
        },
        {
          $set: {
            'availableSlots.$.isBooked': false,
            'availableSlots.$.bookingId': null,
          },
        }
      );

      // Notify clients slot is now free
      const io = req.app.get('io');
      io.to(`expert_${booking.expertId}`).emit('slot_freed', {
        expertId: booking.expertId,
        date: booking.date,
        timeSlot: booking.timeSlot,
      });
    }

    res.json({ success: true, message: 'Booking status updated', data: booking });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createBooking, getBookingsByEmail, updateBookingStatus };
