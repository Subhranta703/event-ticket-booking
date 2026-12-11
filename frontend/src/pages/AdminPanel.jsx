import { useEffect, useState } from 'react';
import api from '../api/axios';

const initialForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: 500,
  seatsAvailable: 50,
};

export default function AdminPanel() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadEvents = async () => {
    const { data } = await api.get('/events/search');
    setEvents(data);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        ...form,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        setFeedback({ type: 'success', text: 'Event updated successfully.' });
        setEditingId(null);
      } else {
        await api.post('/events', payload);
        setFeedback({ type: 'success', text: 'New event created successfully.' });
      }
      setForm(initialForm);
      loadEvents();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error saving event' });
    }
  };

  const handleEdit = (ev) => {
    setEditingId(ev._id);
    const localIso = new Date(new Date(ev.dateTime).getTime() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setForm({
      eventCode: ev.eventCode,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      dateTime: localIso,
      ticketPrice: ev.ticketPrice,
      seatsAvailable: ev.seatsAvailable,
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/events/${id}`);
      setFeedback({ type: 'success', text: 'Event deleted.' });
      loadEvents();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error deleting event' });
    }
  };

  const handleAddSeats = async (id) => {
    const seats = Number(seatInputs[id] || 0);
    if (!Number.isInteger(seats) || seats < 1) return;
    try {
      await api.post(`/events/${id}/add-seats`, { seats });
      setSeatInputs({ ...seatInputs, [id]: '' });
      setFeedback({ type: 'success', text: `Added ${seats} seats.` });
      loadEvents();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Error adding seats' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Admin Event Management</h1>

      {feedback.text && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm border ${
            feedback.type === 'error'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Event Code</label>
          <input
            placeholder="EVT-101"
            className="w-full border border-slate-300 p-2 rounded-lg text-sm"
            value={form.eventCode}
            onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Event Name</label>
          <input
            placeholder="Summer Jazz Fest"
            className="w-full border border-slate-300 p-2 rounded-lg text-sm"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Venue</label>
          <input
            placeholder="City Auditorium"
            className="w-full border border-slate-300 p-2 rounded-lg text-sm"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
          <select
            className="w-full border border-slate-300 p-2 rounded-lg text-sm bg-white"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Date &amp; Time</label>
          <input
            type="datetime-local"
            className="w-full border border-slate-300 p-2 rounded-lg text-sm"
            value={form.dateTime}
            onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Ticket Price (₹)</label>
          <input
            type="number"
            min="0"
            className="w-full border border-slate-300 p-2 rounded-lg text-sm"
            value={form.ticketPrice}
            onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Available Seats</label>
          <input
            type="number"
            min="0"
            className="w-full border border-slate-300 p-2 rounded-lg text-sm"
            value={form.seatsAvailable}
            onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
            required
          />
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            {editingId ? 'Update Event' : 'Create Event'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(initialForm);
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {events.map((ev) => (
          <div
            key={ev._id}
            className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-wrap justify-between items-center gap-4"
          >
            <div>
              <p className="font-bold text-slate-900">
                <span className="font-mono text-indigo-600 mr-2">{ev.eventCode}</span>
                {ev.name}
              </p>
              <p className="text-sm text-slate-600">
                {ev.venue} • {new Date(ev.dateTime).toLocaleString()} • ₹{ev.ticketPrice} •{' '}
                <span className="font-semibold text-slate-800">{ev.seatsAvailable} seats</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                placeholder="+Seats"
                className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-24 text-sm"
                value={seatInputs[ev._id] || ''}
                onChange={(e) => setSeatInputs({ ...seatInputs, [ev._id]: e.target.value })}
              />
              <button
                onClick={() => handleAddSeats(ev._id)}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700"
              >
                Add Seats
              </button>
              <button
                onClick={() => handleEdit(ev)}
                className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-medium hover:bg-amber-600"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(ev._id)}
                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}