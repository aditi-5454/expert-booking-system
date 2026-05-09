const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { createBooking, getBookingsByEmail, updateBookingStatus } = require('../controllers/bookingController');

// Validation middleware
const validateBooking = [
  body('expertId').notEmpty().withMessage('Expert ID is required').isMongoId().withMessage('Invalid expert ID'),
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Please enter a valid email'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid 10-digit Indian mobile number'),
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format')
    .custom((val) => {
      const today = new Date().toISOString().split('T')[0];
      if (val < today) throw new Error('Date cannot be in the past');
      return true;
    }),
  body('timeSlot')
    .notEmpty()
    .withMessage('Time slot is required')
    .matches(/^\d{2}:\d{2}$/)
    .withMessage('Time slot must be in HH:MM format'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

router.post('/', validateBooking, handleValidation, createBooking);
router.get('/', getBookingsByEmail);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;
