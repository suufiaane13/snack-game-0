import { useState, useEffect, useMemo } from 'react';
import type { Route } from "./+types/admin/logs";
import { getLogs, getLogStats, cleanOldLogs } from '../../services/adminService';
import type { Log, LogStats } from '../../services/adminService';

export function meta({}: Route.MetaArgs) {
  return [
    { name: "description", content: "Logs et journal des activités" },
  ];
}

export default function AdminLogs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [stats, setStats] = useState<LogStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // États pour le tableau avancé
  const [sortField, setSortField] = useState<keyof Log>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedLogs, setSelectedLogs] = useState<string[]>([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [userFilter, setUserFilter] = useState('');
  const [selectedLogDetails, setSelectedLogDetails] = useState<Log | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);


  // Charger les logs
  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getLogs({
        page: 1,
        limit: 100
      });
      setLogs(response.logs);
    } catch (err: any) {
      setError(`Erreur lors du chargement des logs: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Fonctions de tri et filtrage
  const handleSort = (field: keyof Log) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedLogs = useMemo(() => {
    let filtered = logs.filter(log => {
      // Filtre par recherche textuelle
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          log.message.toLowerCase().includes(searchLower) ||
          log.userPseudo?.toLowerCase().includes(searchLower) ||
          log.userEmail?.toLowerCase().includes(searchLower) ||
          log.action?.toLowerCase().includes(searchLower) ||
          log.ip?.includes(searchLower);
        
        if (!matchesSearch) return false;
      }

      // Filtre par niveau
      if (selectedLevels.length > 0 && !selectedLevels.includes(log.level)) {
        return false;
      }

      // Filtre par catégorie
      if (selectedCategories.length > 0 && !selectedCategories.includes(log.category)) {
        return false;
      }

      // Filtre par utilisateur spécifique
      if (userFilter) {
        const userLower = userFilter.toLowerCase();
        const matchesUser = 
          log.userPseudo?.toLowerCase().includes(userLower) ||
          log.userEmail?.toLowerCase().includes(userLower);
        
        if (!matchesUser) return false;
      }

      // Filtre par plage de dates
      if (dateRange.start || dateRange.end) {
        const logDate = new Date(log.timestamp);
        const startDate = dateRange.start ? new Date(dateRange.start) : null;
        const endDate = dateRange.end ? new Date(dateRange.end) : null;
        
        if (startDate && logDate < startDate) return false;
        if (endDate && logDate > endDate) return false;
      }

      return true;
    });

    // Tri
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Gestion des types spéciaux
      if (sortField === 'timestamp') {
        aValue = new Date(a.timestamp).getTime();
        bValue = new Date(b.timestamp).getTime();
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return filtered;
  }, [logs, searchTerm, selectedLevels, selectedCategories, userFilter, dateRange, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLogs = filteredAndSortedLogs.slice(startIndex, endIndex);

  // Fonctions utilitaires
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-400 bg-red-900/20 border-red-500/30';
      case 'warn': return 'text-yellow-400 bg-yellow-900/20 border-yellow-500/30';
      case 'info': return 'text-blue-400 bg-blue-900/20 border-blue-500/30';
      case 'debug': return 'text-gray-400 bg-gray-900/20 border-gray-500/30';
      default: return 'text-gray-400 bg-gray-900/20 border-gray-500/30';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'auth': return 'text-green-400 bg-green-900/20 border-green-500/30';
      case 'game': return 'text-purple-400 bg-purple-900/20 border-purple-500/30';
      case 'admin': return 'text-red-400 bg-red-900/20 border-red-500/30';
      case 'system': return 'text-blue-400 bg-blue-900/20 border-blue-500/30';
      case 'user': return 'text-yellow-400 bg-yellow-900/20 border-yellow-500/30';
      default: return 'text-gray-400 bg-gray-900/20 border-gray-500/30';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const toggleLogSelection = (logId: string) => {
    setSelectedLogs(prev => 
      prev.includes(logId) 
        ? prev.filter(id => id !== logId)
        : [...prev, logId]
    );
  };

  const selectAllLogs = () => {
    setSelectedLogs(
      selectedLogs.length === paginatedLogs.length 
        ? [] 
        : paginatedLogs.map(log => log._id)
    );
  };

  const showLogDetails = (log: Log) => {
    setSelectedLogDetails(log);
  };

  const formatLogDetails = (log: Log) => {
    const details = [];
    
    if (log.userPseudo) details.push(`👤 Utilisateur: ${log.userPseudo}`);
    if (log.userEmail) details.push(`📧 Email: ${log.userEmail}`);
    if (log.ip) details.push(`🌐 IP: ${log.ip}`);
    if (log.action) details.push(`⚡ Action: ${log.action}`);
    if (log.userAgent) details.push(`🖥️ Navigateur: ${log.userAgent}`);
    if (log.score) details.push(`🎯 Score: ${log.score}`);
    if (log.gameLevel) details.push(`📊 Niveau: ${log.gameLevel}`);
    if (log.duration) details.push(`⏱️ Durée: ${log.duration}ms`);
    if (log.isNewBestScore) details.push(`🏆 Nouveau meilleur score: Oui`);
    if (log.error) details.push(`❌ Erreur: ${log.error}`);
    
    return details;
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            📝 <span className="text-[#E50914]">Logs</span>
          </h1>
          <p className="text-gray-400">Journal des activités et audit trail</p>
        </div>

        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E50914] mx-auto mb-4"></div>
            <p className="text-gray-400">Chargement des logs...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            📝 <span className="text-[#E50914]">Logs</span>
          </h1>
          <p className="text-gray-400">Journal des activités et audit trail</p>
        </div>
      </div>


      {/* Erreur */}
      {error && (
        <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-6 py-4 rounded-lg">
          <h3 className="font-semibold mb-2">❌ Erreur</h3>
          <p>{error}</p>
        </div>
      )}

      {/* Barre d'outils avancée */}
      <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
        {/* En-tête */}
        <div className="bg-gray-800 px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold text-white">🔍 Filtres et Recherche</h3>
              {/* Indicateurs de filtres actifs */}
              {(searchTerm || selectedLevels.length > 0 || selectedCategories.length > 0 || userFilter || dateRange.start || dateRange.end) && (
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-[#E50914] text-white px-2 py-1 rounded-full">
                    {[
                      searchTerm && 'Recherche',
                      selectedLevels.length > 0 && `${selectedLevels.length} niveau${selectedLevels.length > 1 ? 'x' : ''}`,
                      selectedCategories.length > 0 && `${selectedCategories.length} catégorie${selectedCategories.length > 1 ? 's' : ''}`,
                      userFilter && 'Utilisateur',
                      (dateRange.start || dateRange.end) && 'Dates'
                    ].filter(Boolean).length} filtre{[
                      searchTerm && 'Recherche',
                      selectedLevels.length > 0 && `${selectedLevels.length} niveau${selectedLevels.length > 1 ? 'x' : ''}`,
                      selectedCategories.length > 0 && `${selectedCategories.length} catégorie${selectedCategories.length > 1 ? 's' : ''}`,
                      userFilter && 'Utilisateur',
                      (dateRange.start || dateRange.end) && 'Dates'
                    ].filter(Boolean).length > 1 ? 's' : ''} actif{[
                      searchTerm && 'Recherche',
                      selectedLevels.length > 0 && `${selectedLevels.length} niveau${selectedLevels.length > 1 ? 'x' : ''}`,
                      selectedCategories.length > 0 && `${selectedCategories.length} catégorie${selectedCategories.length > 1 ? 's' : ''}`,
                      userFilter && 'Utilisateur',
                      (dateRange.start || dateRange.end) && 'Dates'
                    ].filter(Boolean).length > 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>📊 Total: {logs.length}</span>
              <span>🔍 Filtrés: {filteredAndSortedLogs.length}</span>
              <span>📄 Page {currentPage} sur {totalPages}</span>
              {selectedLogs.length > 0 && (
                <span className="text-[#E50914]">✅ {selectedLogs.length} sélectionnés</span>
              )}
            </div>
          </div>
        </div>

        {/* Contenu des filtres */}
        <div className="p-6 space-y-6">
          {/* Recherche principale */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">🔍 Recherche textuelle</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher dans les messages, utilisateurs, IP, actions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:border-[#E50914] focus:outline-none focus:ring-2 focus:ring-[#E50914]/20"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Filtres par niveau */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-300">📊 Niveau de log</label>
            <div className="flex flex-wrap gap-2">
              {['error', 'warn', 'info', 'debug'].map((level) => (
                <button
                  key={level}
                  onClick={() => {
                    setSelectedLevels(prev => 
                      prev.includes(level) 
                        ? prev.filter(l => l !== level)
                        : [...prev, level]
                    );
                  }}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    selectedLevels.includes(level)
                      ? getLevelColor(level) + ' ring-2 ring-opacity-50'
                      : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700 hover:text-gray-300'
                  }`}
                >
                  {level === 'error' && '🔴'} 
                  {level === 'warn' && '🟡'} 
                  {level === 'info' && '🔵'} 
                  {level === 'debug' && '⚪'} 
                  {level.toUpperCase()}
                </button>
              ))}
              {selectedLevels.length > 0 && (
                <button
                  onClick={() => setSelectedLevels([])}
                  className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-700 text-gray-300 border border-gray-600 hover:bg-gray-600 transition-colors"
                >
                  ❌ Tout effacer
                </button>
              )}
            </div>
          </div>

          {/* Filtres par catégorie */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-300">🏷️ Catégorie</label>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'auth', label: '🔐 Authentification', icon: '🔐' },
                { key: 'game', label: '🎮 Jeu', icon: '🎮' },
                { key: 'admin', label: '👑 Administration', icon: '👑' },
                { key: 'system', label: '⚙️ Système', icon: '⚙️' },
                { key: 'user', label: '👤 Utilisateur', icon: '👤' }
              ].map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => {
                    setSelectedCategories(prev => 
                      prev.includes(key) 
                        ? prev.filter(c => c !== key)
                        : [...prev, key]
                    );
                  }}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    selectedCategories.includes(key)
                      ? getCategoryColor(key) + ' ring-2 ring-opacity-50'
                      : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700 hover:text-gray-300'
                  }`}
                >
                  {icon} {label}
                </button>
              ))}
              {selectedCategories.length > 0 && (
                <button
                  onClick={() => setSelectedCategories([])}
                  className="px-3 py-2 rounded-lg text-sm font-medium bg-gray-700 text-gray-300 border border-gray-600 hover:bg-gray-600 transition-colors"
                >
                  ❌ Tout effacer
                </button>
              )}
            </div>
          </div>

          {/* Filtres avancés */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-300">🔧 Filtres avancés</h4>
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="text-sm text-[#E50914] hover:text-red-400 transition-colors"
              >
                {showAdvancedFilters ? 'Masquer' : 'Afficher'} les filtres avancés
              </button>
            </div>
            
            {showAdvancedFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                {/* Filtre par utilisateur */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">👤 Utilisateur spécifique</label>
                  <input
                    type="text"
                    placeholder="Pseudo ou email..."
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm placeholder-gray-500 focus:border-[#E50914] focus:outline-none"
                  />
                </div>
                
                {/* Filtre par plage de dates */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">📅 Plage de dates</label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                      className="flex-1 px-2 py-2 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:border-[#E50914] focus:outline-none"
                    />
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                      className="flex-1 px-2 py-2 bg-gray-700 border border-gray-600 rounded text-white text-xs focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Actions et configuration */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between pt-4 border-t border-gray-800">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedLevels([]);
                  setSelectedCategories([]);
                  setUserFilter('');
                  setIpFilter('');
                  setDateRange({ start: '', end: '' });
                  setCurrentPage(1);
                }}
                className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                🔄 Réinitialiser tous les filtres
              </button>
              
              <button
                onClick={() => setShowDetails(!showDetails)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showDetails 
                    ? 'bg-[#E50914] text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {showDetails ? '📋 Vue simple' : '📄 Vue détaillée'}
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-400">Éléments par page:</label>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:border-[#E50914] focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Tableau des logs */}
      <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800 border-b border-gray-700">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedLogs.length === paginatedLogs.length && paginatedLogs.length > 0}
                    onChange={selectAllLogs}
                    className="rounded border-gray-600 bg-gray-700 text-[#E50914] focus:ring-[#E50914]"
                  />
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-gray-300 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('timestamp')}
                >
                  🕒 Date {sortField === 'timestamp' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-gray-300 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('level')}
                >
                  📊 Niveau {sortField === 'level' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-gray-300 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('category')}
                >
                  🏷️ Catégorie {sortField === 'category' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-gray-300 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('message')}
                >
                  💬 Message {sortField === 'message' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-4 py-3 text-left text-sm font-medium text-gray-300 cursor-pointer hover:text-white transition-colors"
                  onClick={() => handleSort('userPseudo')}
                >
                  👤 Utilisateur {sortField === 'userPseudo' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                {showDetails && (
                  <>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">🌐 IP</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">⚡ Action</th>
                  </>
                )}
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">📋 Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={showDetails ? 9 : 7} className="px-6 py-12 text-center text-gray-400">
                    <div className="text-4xl mb-4">📝</div>
                    <p>Aucun log trouvé</p>
                    <p className="text-sm mt-2">
                      {searchTerm || selectedLevels.length > 0 || selectedCategories.length > 0
                        ? 'Aucun résultat pour les filtres sélectionnés'
                        : 'Les logs apparaîtront ici une fois que le système sera actif'
                      }
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedLogs.includes(log._id)}
                        onChange={() => toggleLogSelection(log._id)}
                        className="rounded border-gray-600 bg-gray-700 text-[#E50914] focus:ring-[#E50914]"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getLevelColor(log.level)}`}>
                        {log.level.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getCategoryColor(log.category)}`}>
                        {log.category.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-200 max-w-xs truncate" title={log.message}>
                      {log.message}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">
                      {log.userPseudo || 'Anonyme'}
                    </td>
                    {showDetails && (
                      <>
                        <td className="px-4 py-3 text-sm text-gray-400 font-mono">
                          {log.ip || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-400">
                          {log.action || '-'}
                        </td>
                      </>
                    )}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => showLogDetails(log)}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors"
                      >
                        📋 Détails
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-800 bg-gray-800/50">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-400">
                Affichage de {startIndex + 1} à {Math.min(endIndex, filteredAndSortedLogs.length)} sur {filteredAndSortedLogs.length} logs
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  ← Précédent
                </button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === page
                            ? 'bg-[#E50914] text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Suivant →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Actions en lot */}
      {selectedLogs.length > 0 && (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-300">
              ✅ {selectedLogs.length} log{selectedLogs.length > 1 ? 's' : ''} sélectionné{selectedLogs.length > 1 ? 's' : ''}
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => {
                  // Fonction pour exporter les logs sélectionnés
                  const selectedLogsData = logs.filter(log => selectedLogs.includes(log._id));
                  const dataStr = JSON.stringify(selectedLogsData, null, 2);
                  const dataBlob = new Blob([dataStr], { type: 'application/json' });
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `logs-selection-${new Date().toISOString().split('T')[0]}.json`;
                  link.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                📥 Exporter JSON
              </button>
              
              <button
                onClick={() => {
                  // Fonction pour exporter en CSV
                  const selectedLogsData = logs.filter(log => selectedLogs.includes(log._id));
                  const csvHeaders = 'Date,Niveau,Catégorie,Message,Utilisateur,IP,Action\n';
                  const csvData = selectedLogsData.map(log => 
                    `"${formatDate(log.timestamp)}","${log.level}","${log.category}","${log.message.replace(/"/g, '""')}","${log.userPseudo || ''}","${log.ip || ''}","${log.action || ''}"`
                  ).join('\n');
                  const csvContent = csvHeaders + csvData;
                  const dataBlob = new Blob([csvContent], { type: 'text/csv' });
                  const url = URL.createObjectURL(dataBlob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `logs-selection-${new Date().toISOString().split('T')[0]}.csv`;
                  link.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                📊 Exporter CSV
              </button>
              
              <button
                onClick={() => setSelectedLogs([])}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
              >
                ❌ Désélectionner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal des détails du log */}
      {selectedLogDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg border border-gray-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* En-tête */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">📋 Détails du Log</h3>
                <button
                  onClick={() => setSelectedLogDetails(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Informations principales */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-400">🕒 Date et Heure</label>
                    <p className="text-white">{formatDate(selectedLogDetails.timestamp)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">📊 Niveau</label>
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${getLevelColor(selectedLogDetails.level)}`}>
                      {selectedLogDetails.level.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">🏷️ Catégorie</label>
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${getCategoryColor(selectedLogDetails.category)}`}>
                      {selectedLogDetails.category.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">💬 Message</label>
                    <p className="text-white break-words">{selectedLogDetails.message}</p>
                  </div>
                </div>

                {/* Détails supplémentaires */}
                <div className="border-t border-gray-800 pt-4">
                  <h4 className="text-lg font-semibold text-white mb-3">🔍 Informations Détaillées</h4>
                  <div className="space-y-2">
                    {formatLogDetails(selectedLogDetails).map((detail, index) => (
                      <div key={index} className="text-sm text-gray-300">
                        {detail}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Détails JSON (si disponibles) */}
                {selectedLogDetails.details && (
                  <div className="border-t border-gray-800 pt-4">
                    <h4 className="text-lg font-semibold text-white mb-3">📄 Détails JSON</h4>
                    <pre className="bg-gray-800 p-4 rounded text-sm text-gray-300 overflow-x-auto">
                      {JSON.stringify(selectedLogDetails.details, null, 2)}
                    </pre>
                  </div>
                )}

                {/* Actions */}
                <div className="border-t border-gray-800 pt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      const logData = JSON.stringify(selectedLogDetails, null, 2);
                      const dataBlob = new Blob([logData], { type: 'application/json' });
                      const url = URL.createObjectURL(dataBlob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = `log-${selectedLogDetails._id}.json`;
                      link.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    📥 Exporter JSON
                  </button>
                  <button
                    onClick={() => setSelectedLogDetails(null)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
