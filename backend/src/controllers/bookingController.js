const Event = require('../models/Event');
const Booking = require('../models/Booking');

exports.bookTickets = async (req, res) => {
  try {
    const { tickets } = req.body;

    if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({ message: 'Tickets must be a whole number of at least 1' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (new Date(event.dateTime) <= new Date()) {
      return res.status(400).json({ message: 'Cannot book tickets for an event that has already passed' });
    }

    const updatedEvent = await Event.findOneAndUpdate(
      { _id: event._id, seatsAvailable: { $gte: tickets }, dateTime: { $gt: new Date() } },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ message: 'Not enough seats available for this booking' });
    }

    const booking = await Booking.create({
      user: req.user._id,
      event: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
      bookedAt: new Date(),
      status: 'confirmed',
    });

    const populated = await booking.populate('event');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event')
      .sort({ bookedAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    if (booking.event && new Date(booking.event.dateTime) <= new Date()) {
      return res.status(400).json({ message: 'Cannot cancel a booking after the event has started' });
    }

    booking.status = 'cancelled';
    await booking.save();

    if (booking.event) {
      await Event.findByIdAndUpdate(booking.event._id, {
        $inc: { seatsAvailable: booking.tickets },
      });
    }

    res.status(200).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};