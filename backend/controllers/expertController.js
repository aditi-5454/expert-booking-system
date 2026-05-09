const Expert = require('../models/Expert');

// GET /api/experts
const getExperts = async (req, res) => {
  try {
    const { page = 1, limit = 6, category, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(20, Math.max(1, parseInt(limit)));

    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const total = await Expert.countDocuments(filter);
    const experts = await Expert.find(filter)
      .select('-availableSlots')  // exclude slots in listing for performance
      .sort({ rating: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.json({
      success: true,
      data: experts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasNext: pageNum < Math.ceil(total / limitNum),
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/experts/:id
const getExpertById = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) {
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }

    // Group available slots by date, only future dates
    const today = new Date().toISOString().split('T')[0];
    const slotsByDate = {};

    expert.availableSlots
      .filter((slot) => slot.date >= today)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .forEach((slot) => {
        if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
        slotsByDate[slot.date].push({
          _id: slot._id,
          time: slot.time,
          isBooked: slot.isBooked,
        });
      });

    res.json({
      success: true,
      data: {
        ...expert.toObject(),
        slotsByDate,
      },
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid expert ID' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getExperts, getExpertById };
