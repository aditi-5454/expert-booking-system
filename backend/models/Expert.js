const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  date: { type: String, required: true },        // "YYYY-MM-DD"
  time: { type: String, required: true },        // "HH:MM"
  isBooked: { type: Boolean, default: false },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
});

const expertSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Technology', 'Finance', 'Healthcare', 'Marketing', 'Legal', 'Education', 'Design', 'Business'],
    },
    experience: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
    bio: { type: String, required: true },
    avatar: { type: String, default: '' },
    hourlyRate: { type: Number, required: true },
    skills: [{ type: String }],
    availableSlots: [timeSlotSchema],
  },
  { timestamps: true }
);

// Index for faster search
expertSchema.index({ name: 'text', category: 1 });

module.exports = mongoose.model('Expert', expertSchema);
