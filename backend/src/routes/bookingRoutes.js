const express = require('express');
const { getMyBookings, cancelBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', getMyBookings);
router.post('/:id/cancel', cancelBooking);

module.exports = router;