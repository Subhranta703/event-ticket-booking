const express = require('express');
const {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} = require('../controllers/eventController');
const { bookTickets } = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/search', searchEvents);
router.get('/', getUpcomingEvents);
router.post('/', adminOnly, createEvent);
router.put('/:id', adminOnly, updateEvent);
router.delete('/:id', adminOnly, deleteEvent);
router.post('/:id/add-seats', adminOnly, addSeats);
router.post('/:id/book', bookTickets);

module.exports = router;