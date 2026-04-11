/**
 * Layout-Komponente mit Navigation
 */
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, Home, Gift, Trophy, User, MessageSquare, Settings, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/give-stars', icon: Star, label: 'Sterne vergeben' },
    { to: '/rewards', icon: Gift, label: 'Belohnungen' },
    { to: '/leaderboard', icon: Trophy, label: 'Rangliste' },
    { to: '/profile', icon: User, label: 'Profil' },
    { to: '/feedback', icon: MessageSquare, label: 'Feedback' },
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', icon: Settings, label: 'Admin' });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden gradient-primary text-white p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Star className="h-6 w-6" fill="currentColor" />
          <span className="font-bold text-lg">StarReward</span>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`
        ${menuOpen ? 'block' : 'hidden'} md:block
        w-full md:w-64 bg-white shadow-lg md:min-h-screen
        fixed md:static top-16 left-0 right-0 bottom-0 z-50 md:z-auto
        overflow-y-auto
      `}>
        {/* Desktop Logo */}
        <div className="hidden md:flex items-center gap-2 p-6 gradient-primary text-white">
          <Star className="h-8 w-8" fill="currentColor" />
          <span className="font-bold text-xl">StarReward</span>
        </div>

        {/* User Info */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <span className="text-primary-600 font-semibold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              )}
            </div>
            <div>
              <p className="font-medium text-sm">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Star className="h-3 w-3 text-yellow-500" fill="currentColor" />
                {user?.starsReceived || 0} Sterne
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                ${isActive 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'text-gray-600 hover:bg-gray-100'}
              `}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 mt-auto border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 w-full transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Abmelden</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 bg-gray-50 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
