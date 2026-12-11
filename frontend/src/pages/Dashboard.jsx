import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchEvents = async (useSearch = false, currentFilters = filters) => {
    setLoading(true);
    try {
      const endpoint = useSearch ? '/events/search' : '/events';
      const params = useSearch
        ? Object.fromEntries(Object.entries(currentFilters).filter(([_, v]) => v !== ''))
        : {};
      const { data } = await api.get(endpoint, { params });
      setEvents(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(false);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setError('');
    fetchEvents(true);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setError('');
    fetchEvents(false, emptyFilters);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/events/${selectedEvent._id}/book`, { tickets: Number(tickets) });
      setSuccess(`Booked ${tickets} ticket(s) for ${selectedEvent.name}!`);
      setSelectedEvent(null);
      setTickets(1);
      fetchEvents(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Upcoming Events</h1>
        <p className="text-sm text-slate-500 mt-1">Discover concerts, conferences, sports, and theatre shows</p>
      </div>

      {success && (
        <div className="mb-4 p-3.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3.5 bg-red-50 text-red-800 border border-red-200 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Search & Filter Bar */}
      <form onSubmit={handleSearch} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-8 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Search event name..."
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Venue..."
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          />
          <select
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="other">Other</option>
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min ₹"
              className="w-1/2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            />
            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              className="w-1/2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span>Date range:</span>
            <input
              type="date"
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
            <span>to</span>
            <input
              type="date"
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700"
            >
              Search Events
            </button>
          </div>
        </div>
      </form>

      {/* Event Cards */}
      {loading ? (
        <p className="text-center text-slate-500 py-12">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-slate-100">
          <p className="text-slate-600 font-medium">No events found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map((ev) => {
            const isPast = new Date(ev.dateTime) <= new Date();
            const isSoldOut = ev.seatsAvailable === 0;
            const disabled = isPast || isSoldOut;

            return (
              <div
                key={ev._id}
                className="bg-white rounded-xl shadow-sm p-5 flex flex-col justify-between border border-slate-100 hover:shadow-md transition"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wide px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md">
                      {ev.category}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{ev.eventCode}</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{ev.name}</h2>
                  <p className="text-sm text-slate-600 mt-1">{ev.venue}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(ev.dateTime).toLocaleString()}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-sm">
                    <span className="font-bold text-lg text-slate-900">₹{ev.ticketPrice}</span>
                    <span className={isSoldOut ? 'text-red-600 font-semibold' : 'text-emerald-600 font-medium'}>
                      {isSoldOut ? 'Sold Out' : `${ev.seatsAvailable} seats left`}
                    </span>
                  </div>
                </div>

                <button
                  disabled={disabled}
                  onClick={() => {
                    setSelectedEvent(ev);
                    setTickets(1);
                    setError('');
                  }}
                  className={`mt-5 w-full py-2.5 rounded-lg font-medium text-sm transition ${
                    disabled
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isPast ? 'Event Passed' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-xl font-bold text-slate-900 mb-1">Book: {selectedEvent.name}</h3>
            <p className="text-sm text-slate-600 mb-4">
              {selectedEvent.venue} • {selectedEvent.seatsAvailable} seats available
            </p>
            <form onSubmit={handleBook}>
              <label className="block text-sm font-medium text-slate-700 mb-1">Number of Tickets</label>
              <input
                type="number"
                min="1"
                max={selectedEvent.seatsAvailable}
                value={tickets}
                onChange={(e) => setTickets(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mb-4"
                required
              />
              <div className="bg-slate-50 p-3 rounded-lg flex justify-between items-center mb-5">
                <span className="text-sm text-slate-600">Total Amount</span>
                <span className="text-lg font-bold text-slate-900">
                  ₹{Number(tickets || 0) * selectedEvent.ticketPrice}
                </span>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}