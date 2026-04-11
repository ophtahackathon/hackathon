/**
 * Haupt-App-Komponente mit Routing
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import GiveStars from './pages/GiveStars';
import Rewards from './pages/Rewards';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import Feedback from './pages/Feedback';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRewards from './pages/admin/AdminRewards';
import AdminUsers from './pages/admin/AdminUsers';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminTimeTec from './pages/admin/AdminTimeTec';
import AdminDSGVO from './pages/admin/AdminDSGVO';
import PrivacyPolicy from './pages/PrivacyPolicy';

// Layout
import Layout from './components/Layout';

// Protected Route Komponente
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }
  
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" />;
  
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Öffentliche Routen */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      
      {/* Geschützte Routen */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="give-stars" element={<GiveStars />} />
        <Route path="rewards" element={<Rewards />} />
        <Route path="profile" element={<Profile />} />
        <Route path="profile/:id" element={<Profile />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="feedback" element={<Feedback />} />
        
        {/* Admin-Routen */}
        <Route path="admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="admin/rewards" element={<ProtectedRoute adminOnly><AdminRewards /></ProtectedRoute>} />
        <Route path="admin/users" element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
        <Route path="admin/feedback" element={<ProtectedRoute adminOnly><AdminFeedback /></ProtectedRoute>} />
        <Route path="admin/timetec" element={<ProtectedRoute adminOnly><AdminTimeTec /></ProtectedRoute>} />
        <Route path="admin/dsgvo" element={<ProtectedRoute adminOnly><AdminDSGVO /></ProtectedRoute>} />
      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          duration: 4000,
          style: { background: '#333', color: '#fff' }
        }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
