import { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  // Fermer les dropdowns quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Redirection si pas admin
  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      navigate('/');
      return;
    }
  }, [user, authLoading, navigate]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header Admin avec exactement le même design que la navbar client */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-800/50 bg-black/80 backdrop-blur-xl supports-[backdrop-filter]:bg-black/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo avec le même design */}
            <Link 
              to="/" 
              className="flex items-center space-x-3 group transition-all duration-300 hover:scale-105"
            >
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#E50914] to-red-500 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative bg-gradient-to-r from-[#E50914] to-red-600 rounded-lg p-2">
                  <span className="text-2xl">🐍</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-white group-hover:text-[#E50914] transition-colors">
                  Snake Game
                </span>
                <span className="text-xs text-gray-400 -mt-1">Admin Panel</span>
              </div>
            </Link>

            {/* Desktop Navigation Admin */}
            <nav className="hidden md:flex items-center space-x-2">
              {/* Dashboard */}
              <Link
                to="/admin"
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive('/admin')
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                📊 Dashboard
              </Link>
              
              {/* Utilisateurs */}
              <Link
                to="/admin/users"
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive('/admin/users')
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                👥 Utilisateurs
              </Link>

              {/* Analytics */}
              <Link
                to="/admin/analytics"
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive('/admin/analytics')
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                📈 Analytics
              </Link>

              {/* Configuration */}
              <Link
                to="/admin/settings"
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive('/admin/settings')
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                ⚙️ Configuration
              </Link>

              {/* Logs */}
              <Link
                to="/admin/logs"
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive('/admin/logs')
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                📝 Logs
              </Link>

              {/* Sauvegarde */}
              <Link
                to="/admin/backup"
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive('/admin/backup')
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                💾 Sauvegarde
              </Link>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-800/50 transition-all duration-300"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-[#E50914] to-red-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user.pseudo.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">{user.pseudo}</p>
                  </div>
                  <svg className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50">
                    <div className="p-4 border-b border-gray-700">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-[#E50914] to-red-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-lg font-semibold">
                            {user.pseudo.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-white">{user.pseudo}</p>
                          <p className="text-sm text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="py-2">
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800/50 transition-colors"
                      >
                        👤 Voir mon profil
                      </Link>
                      <Link
                        to="/leaderboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800/50 transition-colors"
                      >
                        🏆 Classement
                      </Link>
                      
                      <div className="border-t border-gray-700 my-1"></div>
                      <button
                        onClick={async () => {
                          setIsProfileOpen(false);
                          try {
                            await logout();
                          } catch (error) {
                            console.error('Erreur lors de la déconnexion:', error);
                          }
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        🚪 Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden border-t border-gray-800/50 py-4">
              <nav className="flex flex-col space-y-2">
                {/* Mobile Profile Header */}
                <div className="px-4 py-3 bg-gray-800/50 rounded-lg mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-[#E50914] to-red-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-lg font-semibold">
                        {user.pseudo.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-white">{user.pseudo}</p>
                      <p className="text-sm text-gray-400">{user.email}</p>
                      <p className="text-xs text-[#E50914]">Admin Panel</p>
                    </div>
                  </div>
                </div>

                {/* Mobile Navigation Links */}
                <Link
                  to="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive('/admin')
                      ? 'bg-[#E50914] text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  📊 Dashboard
                </Link>
                
                <Link
                  to="/admin/users"
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive('/admin/users')
                      ? 'bg-[#E50914] text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  👥 Utilisateurs
                </Link>

                <Link
                  to="/admin/analytics"
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive('/admin/analytics')
                      ? 'bg-[#E50914] text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  📈 Analytics
                </Link>

                <Link
                  to="/admin/settings"
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive('/admin/settings')
                      ? 'bg-[#E50914] text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  ⚙️ Configuration
                </Link>

                <Link
                  to="/admin/logs"
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive('/admin/logs')
                      ? 'bg-[#E50914] text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  📝 Logs
                </Link>

                <Link
                  to="/admin/backup"
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive('/admin/backup')
                      ? 'bg-[#E50914] text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  💾 Sauvegarde
                </Link>

                <div className="border-t border-gray-800/50 my-2"></div>

                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="px-4 py-3 rounded-lg font-medium text-gray-300 hover:text-white hover:bg-gray-800/50 transition-colors"
                >
                  👤 Mon Profil
                </Link>

                <button
                  onClick={async () => {
                    setIsMenuOpen(false);
                    try {
                      await logout();
                    } catch (error) {
                      console.error('Erreur lors de la déconnexion:', error);
                    }
                  }}
                  className="px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg font-medium transition-colors"
                >
                  🚪 Déconnexion
                </button>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Contenu principal avec le même espacement que les pages utilisateur */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <Outlet />
      </main>
    </div>
  );
};
