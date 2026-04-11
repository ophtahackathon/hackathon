/**
 * Layout-Komponente mit Navigation
 * Mobile-optimiert mit Bottom-Navigation
 */
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, Home, Gift, Trophy, User, MessageSquare, Settings, LogOut, Menu, X, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const mainNavItems = [
    { to: '/dashboard', icon: Home, label: 'Home' },
    { to: '/give-stars', icon: Star, label: 'Sterne' },
    { to: '/rewards', icon: Gift, label: 'Belohnungen' },
    { to: '/leaderboard', icon: Trophy, label: 'Rangliste' },
  ];

  const moreNavItems = [
    { to: '/profile', icon: User, label: 'Profil' },
    { to: '/feedback', icon: MessageSquare, label: 'Feedback' },
  ];

  if (user?.role === 'admin') {
    moreNavItems.push({ to: '/admin', icon: Settings, label: 'Admin' });
  }
  if (user?.role === 'dpo') {
    moreNavItems.push({ to: '/admin/dsgvo', icon: Settings, label: 'Datenschutz' });
  }

  const allNavItems = [...mainNavItems, ...moreNavItems];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden gradient-primary text-white px-4 py-3 flex justify-between items-center sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5" fill="currentColor" />
          <span className="font-bold text-lg">StarReward</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white/20 rounded-full px-2 py-1 text-xs">
            <Star className="h-3 w-3" fill="currentColor" />
            <span>{user?.starsAvailable || 0}</span>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-1">
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Overlay Menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50" style={{ top: '52px' }}>
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <div className="relative bg-white w-full max-h-[calc(100vh-52px)] overflow-y-auto shadow-xl animate-slide-down">
            {/* User Info */}
            <div className="p-4 bg-gray-50 border-b flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt="" className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <span className="text-primary-600 font-bold text-lg">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold truncate">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-gray-500">{user?.practiceName}</p>
              </div>
            </div>

            {/* Navigation Items */}
            <nav className="p-2">
              {allNavItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `
                    flex items-center justify-between px-4 py-3.5 rounded-xl transition-colors
                    ${isActive 
                      ? 'bg-primary-50 text-primary-700' 
                      : 'text-gray-700 active:bg-gray-100'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{label}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </NavLink>
              ))}
            </nav>

            {/* Logout */}
            <div className="p-2 border-t">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-red-600 active:bg-red-50 w-full"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Abmelden</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 bg-white shadow-lg min-h-screen sticky top-0">
        {/* Desktop Logo */}
        <div className="flex items-center gap-2 p-6 gradient-primary text-white">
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
        <nav className="p-4 space-y-1 flex-1">
          {allNavItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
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
        <div className="p-4 border-t">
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
      <main className="flex-1 p-4 md:p-8 bg-gray-50 min-h-screen pb-20 md:pb-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40 safe-area-bottom">
        <div className="flex justify-around items-center py-1">
          {mainNavItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `
                flex flex-col items-center gap-0.5 py-2 px-3 rounded-lg min-w-0
                ${isActive 
                  ? 'text-primary-600' 
                  : 'text-gray-400'}
              `}
            >
              <Icon className="h-5 w-5" fill={location.pathname === to ? 'currentColor' : 'none'} />
              <span className="text-[10px] font-medium truncate">{label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/profile"
            className={({ isActive }) => `
              flex flex-col items-center gap-0.5 py-2 px-3 rounded-lg min-w-0
              ${isActive ? 'text-primary-600' : 'text-gray-400'}
            `}
          >
            <User className="h-5 w-5" />
            <span className="text-[10px] font-medium">Mehr</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
