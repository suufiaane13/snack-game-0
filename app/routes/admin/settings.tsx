import { useState, useEffect } from 'react';
import type { Route } from "./+types/admin/settings";
import {
  getGameSettings,
  updateGameSettings
} from '../../services/adminService';

export function meta({}: Route.MetaArgs) {
  return [
    { name: "description", content: "Configuration du jeu Snake" },
  ];
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fonction pour formater la date de manière professionnelle
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
    const months = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'];
    
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${dayName} ${day} ${month} ${year}, à ${hours}h ${minutes}min`;
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await getGameSettings();
      setSettings(data.settings);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      await updateGameSettings(settings);
      setSuccess('Paramètres sauvegardés avec succès !');
      
      // Recharger les paramètres pour avoir les valeurs finales
      await fetchSettings();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('Êtes-vous sûr de vouloir réinitialiser tous les paramètres aux valeurs par défaut ?')) {
      fetchSettings();
    }
  };

  const updateSetting = (key: string, value: any) => {
    setSettings((prev: any) => ({
      ...prev,
      [key]: value
    }));
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#E50914]"></div>
        <p className="mt-4 text-gray-400">Chargement de la configuration...</p>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            ⚙️ <span className="text-[#E50914]">Configuration</span>
          </h1>
          <p className="text-gray-400">Paramètres du jeu Snake</p>
        </div>
        <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-6 py-4 rounded-lg">
          Impossible de charger la configuration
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
            ⚙️ <span className="text-[#E50914]">Configuration</span>
          </h1>
          <p className="text-gray-400">Paramètres du jeu Snake</p>
          {settings.lastUpdated && (
            <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
              <span>🕒</span>
              <span>{formatDate(settings.lastUpdated)}</span>
            </div>
          )}
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
          >
            🔄 Réinitialiser
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-[#E50914] text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? '💾 Sauvegarde...' : '💾 Sauvegarder'}
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-6 py-4 rounded-lg">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-500 bg-opacity-10 border border-green-500 text-green-500 px-6 py-4 rounded-lg">
          {success}
        </div>
      )}

      {/* Configuration par sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Paramètres de Vitesse */}
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            🚀 Vitesse du Jeu
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Vitesse de base (ms)
              </label>
              <input
                type="number"
                min="50"
                max="500"
                value={settings.gameSpeed}
                onChange={(e) => updateSetting('gameSpeed', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">Plus bas = plus rapide (50-500ms)</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Augmentation de vitesse par niveau
              </label>
              <input
                type="number"
                min="0"
                max="20"
                value={settings.speedIncrease}
                onChange={(e) => updateSetting('speedIncrease', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">Réduction de vitesse par niveau (0-20ms)</p>
            </div>
          </div>
        </div>

        {/* Paramètres de Score */}
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            🎯 Système de Score
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Points par nourriture
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={settings.pointsPerFood}
                onChange={(e) => updateSetting('pointsPerFood', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Multiplicateur de bonus
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={settings.bonusMultiplier}
                onChange={(e) => updateSetting('bonusMultiplier', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Probabilité de Nourriture Bonus (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="1"
                value={Math.round(settings.bonusProbability * 100)}
                onChange={(e) => updateSetting('bonusProbability', parseInt(e.target.value) / 100)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Chance d'apparition de nourriture bonus (0-50%)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Paramètres de Grille - Centré */}
      <div className="flex justify-center">
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 w-full max-w-md">
          <h3 className="text-xl font-bold mb-4 flex items-center justify-center">
            📐 Grille de Jeu
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Taille de grille (n×n)
              </label>
              <input
                type="number"
                min="10"
                max="50"
                value={settings.gridSize}
                onChange={(e) => updateSetting('gridSize', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">Taille de la grille (10-50)</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Taille maximale de grille
              </label>
              <input
                type="number"
                min="15"
                max="60"
                value={settings.maxGridSize}
                onChange={(e) => updateSetting('maxGridSize', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}