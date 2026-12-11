const Event = require('../models/Event');

exports.createEvent = async (req, res) => {
  try {
    const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;
    if (!eventCode || !name || !venue || !category || !dateTime || ticketPrice == null || seatsAvailable == null) {
      return res.status(400).json({ message: 'All event fields are required' });
    }

    const duplicate = await Event.findOne({ eventCode: eventCode.trim().toUpperCase() });
    if (duplicate) {
      return res.status(409).json({ message: `Event code '${eventCode}' already exists` });
    }

    const event = await Event.create({
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable,
    });

    res.status(201).json(event);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Event code must be unique' });
    }
    res.status(400).json({ message: error.message });
  }
};

exports.getUpcomingEvents = async (_req, res) => {
  try {
    const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.searchEvents = async (req, res) => {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;
    const query = {};

    if (name) query.name = { $regex: name, $options: 'i' };
    if (venue) query.venue = { $regex: venue, $options: 'i' };
    if (category) query.category = category.toLowerCase();

    if (startDate || endDate) {
      query.dateTime = {};
      if (startDate) query.dateTime.$gte = new Date(startDate);
      if (endDate) query.dateTime.$lte = new Date(endDate);
    }

    if (minPrice != null || maxPrice != null) {
      query.ticketPrice = {};
      if (minPrice != null && minPrice !== '') query.ticketPrice.$gte = Number(minPrice);
      if (maxPrice != null && maxPrice !== '') query.ticketPrice.$lte = Number(maxPrice);
    }

    const events = await Event.find(query).sort({ dateTime: 1 });
    res.status(200).json(events);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.body.eventCode) {
      const normalizedCode = req.body.eventCode.trim().toUpperCase();
      const duplicate = await Event.findOne({ eventCode: normalizedCode, _id: { $ne: id } });
      if (duplicate) {
        return res.status(409).json({ message: `Event code '${normalizedCode}' already exists` });
      }
      req.body.eventCode = normalizedCode;
    }

    const updated = await Event.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.addSeats = async (req, res) => {
  try {
    const { seats } = req.body;
    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({ message: 'Seats must be a whole number of at least 1' });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $inc: { seatsAvailable: seats } },
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};