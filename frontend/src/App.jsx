import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import MyBookings from './pages/MyBookings';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import Register from './pages/Register';

function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-slate-900 text-white px-6 py-4 shadow">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/" className="font-bold text-xl tracking-tight text-indigo-400">
          TicketCraft
        </Link>
        <div className="flex items-center gap-5 text-sm">
          {user ? (
            <>
              <Link to="/" className="hover:text-indigo-300 transition">Events</Link>
              <Link to="/bookings" className="hover:text-indigo-300 transition">My Bookings</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-indigo-300 transition">Admin Panel</Link>
              )}
              <span className="text-slate-400 hidden sm:inline">({user.name})</span>
              <button
                onClick={logout}
                className="bg-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-600 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-300">Login</Link>
              <Link to="/register" className="bg-indigo-600 px-3.5 py-1.5 rounded-lg hover:bg-indigo-500">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function ProtectedRoute({ children, adminRequired = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (adminRequired && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminRequired><AdminPanel /></ProtectedRoute>} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}