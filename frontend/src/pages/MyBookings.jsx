import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/me');
      setBookings(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.post(`/bookings/${id}/cancel`);
      setMessage('Booking cancelled and seats returned.');
      loadBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to cancel booking');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">My Bookings</h1>

      {message && (
        <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading your bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-100 text-center text-slate-600">
          You haven&apos;t booked any tickets yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const eventStarted = b.event && new Date(b.event.dateTime) <= new Date();
            const canCancel = b.status === 'confirmed' && !eventStarted;

            return (
              <div
                key={b._id}
                className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex flex-wrap justify-between items-center gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900">{b.event?.name || 'Event Unavailable'}</h2>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  {b.event && (
                    <p className="text-sm text-slate-600 mt-1">
                      {b.event.venue} • Event Date: {new Date(b.event.dateTime).toLocaleString()}
                    </p>
                  )}
                  <p className="text-sm font-medium text-slate-800 mt-1">
                    Tickets: {b.tickets} • Total Paid: ₹{b.totalPrice}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Booked on {new Date(b.bookedAt).toLocaleString()}
                  </p>
                </div>

                {canCancel && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium transition"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}