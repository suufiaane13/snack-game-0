import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useState, useRef, useEffect } from 'react';

interface NavbarProps {
  soundOn?: boolean;
  onSoundToggle?: () => void;
}

export const Navbar = ({ soundOn, onSoundToggle }: NavbarProps = {}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const adminRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location.pathname === path;

  // Fermer les dropdowns quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (adminRef.current && !adminRef.current.contains(event.target as Node)) {
        setIsAdminOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-800/50 bg-black/80 backdrop-blur-xl supports-[backdrop-filter]:bg-black/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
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
              <span className="text-xs text-gray-400 -mt-1">Pro Edition</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {user ? (
              <>
                {/* Main Navigation */}
                {user.role === 'admin' ? (
                  /* Admin Dropdown */
                  <div className="relative" ref={adminRef}>
                    <button
                      onClick={() => setIsAdminOpen(!isAdminOpen)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2 ${
                        location.pathname.startsWith('/admin')
                          ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                          : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                      }`}
                    >
                      <span>👑 Admin</span>
                      <svg className={`w-4 h-4 transition-transform duration-200 ${isAdminOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isAdminOpen && (
                      <div className="absolute left-0 mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50">
                        <div className="p-4 border-b border-gray-700">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-[#E50914] to-red-600 rounded-lg flex items-center justify-center">
                              <span className="text-white text-lg">👑</span>
                            </div>
                            <div>
                              <p className="font-medium text-white">Administration</p>
                              <p className="text-sm text-gray-400">Snake Game Admin Panel</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="py-2">
                          {/* Dashboard */}
                          <Link
                            to="/admin"
                            onClick={() => setIsAdminOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-3 text-sm transition-colors ${
                              location.pathname === '/admin'
                                ? 'bg-[#E50914]/20 text-[#E50914]'
                                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            }`}
                          >
                            <span className="text-lg">📊</span>
                            <div>
                              <div className="font-medium">Dashboard</div>
                              <div className="text-xs text-gray-400">Vue d'ensemble</div>
                            </div>
                          </Link>

                          {/* Utilisateurs */}
                          <Link
                            to="/admin/users"
                            onClick={() => setIsAdminOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-3 text-sm transition-colors ${
                              location.pathname.startsWith('/admin/users')
                                ? 'bg-[#E50914]/20 text-[#E50914]'
                                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            }`}
                          >
                            <span className="text-lg">👥</span>
                            <div>
                              <div className="font-medium">Utilisateurs</div>
                              <div className="text-xs text-gray-400">Gestion des utilisateurs</div>
                            </div>
                          </Link>

                          {/* Analytics */}
                          <Link
                            to="/admin/analytics"
                            onClick={() => setIsAdminOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-3 text-sm transition-colors ${
                              location.pathname.startsWith('/admin/analytics')
                                ? 'bg-[#E50914]/20 text-[#E50914]'
                                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            }`}
                          >
                            <span className="text-lg">📈</span>
                            <div>
                              <div className="font-medium">Analytics</div>
                              <div className="text-xs text-gray-400">Statistiques avancées</div>
                            </div>
                          </Link>

                          {/* Configuration */}
                          <Link
                            to="/admin/settings"
                            onClick={() => setIsAdminOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-3 text-sm transition-colors ${
                              location.pathname.startsWith('/admin/settings')
                                ? 'bg-[#E50914]/20 text-[#E50914]'
                                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            }`}
                          >
                            <span className="text-lg">⚙️</span>
                            <div>
                              <div className="font-medium">Configuration</div>
                              <div className="text-xs text-gray-400">Paramètres du jeu</div>
                            </div>
                          </Link>

                          {/* Logs */}
                          <Link
                            to="/admin/logs"
                            onClick={() => setIsAdminOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-3 text-sm transition-colors ${
                              location.pathname.startsWith('/admin/logs')
                                ? 'bg-[#E50914]/20 text-[#E50914]'
                                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            }`}
                          >
                            <span className="text-lg">📝</span>
                            <div>
                              <div className="font-medium">Logs</div>
                              <div className="text-xs text-gray-400">Journal des activités</div>
                            </div>
                          </Link>

                          {/* Sauvegarde */}
                          <Link
                            to="/admin/backup"
                            onClick={() => setIsAdminOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-3 text-sm transition-colors ${
                              location.pathname.startsWith('/admin/backup')
                                ? 'bg-[#E50914]/20 text-[#E50914]'
                                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            }`}
                          >
                            <span className="text-lg">💾</span>
                            <div>
                              <div className="font-medium">Sauvegarde</div>
                              <div className="text-xs text-gray-400">Export et restauration</div>
                            </div>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Lien Jouer pour utilisateurs normaux */
                  <Link
                    to="/game"
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                      isActive('/game')
                        ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                        : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    🎮 Jouer
                  </Link>
                )}
                
                <Link
                  to="/leaderboard"
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    isActive('/leaderboard')
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  🏆 Classement
                </Link>

                {/* Bouton Son */}
                {onSoundToggle && (
                  <button
                    onClick={onSoundToggle}
                    className={`px-3 py-2 rounded-lg transition-all duration-300 hover:bg-gray-800/50 ${
                      soundOn 
                        ? 'text-green-400 hover:text-green-300' 
                        : 'text-gray-400 hover:text-gray-300'
                    }`}
                    title={soundOn ? 'Désactiver le son' : 'Activer le son'}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {soundOn ? (
                        // Icône volume activé
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      ) : (
                        // Icône volume désactivé
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                      )}
                    </svg>
                  </button>
                )}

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
                          className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          🚪 Déconnexion
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg font-medium transition-all duration-300"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-gradient-to-r from-[#E50914] to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-[#E50914]/25 hover:scale-105"
                >
                  S'inscrire
                </Link>
              </>
            )}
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
              {user ? (
                <>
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
                        <p className="text-xs text-[#E50914]">Meilleur score: {user.bestScore}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Navigation Links */}
                  {user.role === 'admin' ? (
                    /* Mobile Admin Dropdown */
                    <div className="space-y-2">
                      <div className="px-4 py-3 bg-[#E50914]/10 border border-[#E50914]/20 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-[#E50914] to-red-600 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">👑</span>
                          </div>
                          <div>
                            <p className="font-medium text-[#E50914]">Administration</p>
                            <p className="text-xs text-gray-400">Snake Game Admin Panel</p>
                          </div>
                        </div>
                      </div>

                      {/* Dashboard */}
                      <Link
                        to="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                          location.pathname === '/admin'
                            ? 'bg-[#E50914] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <span className="text-lg">📊</span>
                        <div>
                          <div>Dashboard</div>
                          <div className="text-xs opacity-75">Vue d'ensemble</div>
                        </div>
                      </Link>

                      {/* Utilisateurs */}
                      <Link
                        to="/admin/users"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                          location.pathname.startsWith('/admin/users')
                            ? 'bg-[#E50914] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <span className="text-lg">👥</span>
                        <div>
                          <div>Utilisateurs</div>
                          <div className="text-xs opacity-75">Gestion des utilisateurs</div>
                        </div>
                      </Link>

                      {/* Analytics */}
                      <Link
                        to="/admin/analytics"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                          location.pathname.startsWith('/admin/analytics')
                            ? 'bg-[#E50914] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <span className="text-lg">📈</span>
                        <div>
                          <div>Analytics</div>
                          <div className="text-xs opacity-75">Statistiques avancées</div>
                        </div>
                      </Link>

                      {/* Configuration */}
                      <Link
                        to="/admin/settings"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                          location.pathname.startsWith('/admin/settings')
                            ? 'bg-[#E50914] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <span className="text-lg">⚙️</span>
                        <div>
                          <div>Configuration</div>
                          <div className="text-xs opacity-75">Paramètres du jeu</div>
                        </div>
                      </Link>

                      {/* Logs */}
                      <Link
                        to="/admin/logs"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                          location.pathname.startsWith('/admin/logs')
                            ? 'bg-[#E50914] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <span className="text-lg">📝</span>
                        <div>
                          <div>Logs</div>
                          <div className="text-xs opacity-75">Journal des activités</div>
                        </div>
                      </Link>

                      {/* Sauvegarde */}
                      <Link
                        to="/admin/backup"
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                          location.pathname.startsWith('/admin/backup')
                            ? 'bg-[#E50914] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <span className="text-lg">💾</span>
                        <div>
                          <div>Sauvegarde</div>
                          <div className="text-xs opacity-75">Export et restauration</div>
                        </div>
                      </Link>
                    </div>
                  ) : (
                    /* Lien Jouer pour utilisateurs normaux */
                    <Link
                      to="/game"
                      onClick={() => setIsMenuOpen(false)}
                      className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                        isActive('/game')
                          ? 'bg-[#E50914] text-white'
                          : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                      }`}
                    >
                      🎮 Jouer
                    </Link>
                  )}
                  
                  <Link
                    to="/leaderboard"
                    onClick={() => setIsMenuOpen(false)}
                    className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                      isActive('/leaderboard')
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    🏆 Classement
                  </Link>
                  
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                      isActive('/profile')
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    👤 Mon Profil
                  </Link>


                  {onSoundToggle && (
                    <button
                      onClick={() => {
                        onSoundToggle();
                        setIsMenuOpen(false);
                      }}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                        soundOn 
                          ? 'bg-green-600/20 text-green-400' 
                          : 'bg-gray-600/20 text-gray-400'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {soundOn ? (
                          // Icône volume activé
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        ) : (
                          // Icône volume désactivé
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                        )}
                      </svg>
                      <span>{soundOn ? 'Son activé' : 'Son désactivé'}</span>
                    </button>
                  )}

                  <div className="border-t border-gray-700 my-2"></div>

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
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg font-medium transition-colors"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-3 bg-gradient-to-r from-[#E50914] to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300"
                  >
                    S'inscrire
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
