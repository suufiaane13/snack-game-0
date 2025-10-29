import { useState } from 'react';
import type { Route } from "./+types/admin/backup";
import {
  createSelectiveBackup,
  downloadBackup,
  downloadBackupCSV,
  type ExportOptions
} from '../../services/adminService';
import CalendarPro from '../../components/CalendarPro';

export function meta({}: Route.MetaArgs) {
  return [
    { name: "description", content: "Gestion des sauvegardes administrateur" },
  ];
}

export default function AdminBackup() {
  const [actionLoading, setActionLoading] = useState(false);
  const [showSelectiveModal, setShowSelectiveModal] = useState(false);
  const [backupForm, setBackupForm] = useState({
    name: '',
    description: '',
    options: {
      includeUsers: true,
      includeScores: true,
      includeSettings: true,
      includeLogs: true,
      dateRange: {
        start: '',
        end: ''
      },
      userIds: [] as string[],
      logLevels: [] as string[],
      logCategories: [] as string[]
    } as ExportOptions
  });

  // États séparés pour les dates du picker
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<'json' | 'csv'>('json');

  const handleCreateSelectiveBackup = async () => {
    try {
      setActionLoading(true);
      
      // Convertir les dates en ISO string pour l'API
      const options = {
        ...backupForm.options,
        dateRange: {
          start: startDate ? startDate.toISOString() : '',
          end: endDate ? endDate.toISOString() : ''
        }
      };
      
      // Créer la sauvegarde (l'API retourne la sauvegarde créée)
      const response = await createSelectiveBackup(backupForm.name, backupForm.description, options);
      
      // Attendre un peu que la sauvegarde soit prête
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Récupérer l'ID de la sauvegarde créée
      const backupId = response.backup?._id || response.backup?.id;
      
      if (backupId) {
        // Télécharger directement dans le format choisi
        await handleDownloadBackup(backupId, backupForm.name, selectedFormat);
        alert(`✅ Sauvegarde créée et téléchargée en ${selectedFormat.toUpperCase()} !`);
      } else {
        alert('✅ Sauvegarde créée avec succès !');
      }
      
      setShowSelectiveModal(false);
      setBackupForm({
        name: '',
        description: '',
        options: {
          includeUsers: true,
          includeScores: true,
          includeSettings: true,
          includeLogs: true,
          dateRange: { start: '', end: '' },
          userIds: [],
          logLevels: [],
          logCategories: []
        }
      });
      setSelectedFormat('json');
    } catch (err: any) {
      alert(`❌ Erreur: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadBackup = async (id: string, name: string, format: 'json' | 'csv' = 'json') => {
    try {
      let blob: Blob;
      if (format === 'csv') {
        blob = await downloadBackupCSV(id);
      } else {
        blob = await downloadBackup(id);
      }
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup-${name.replace(/[^a-zA-Z0-9]/g, '-')}.${format}`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(`❌ Erreur de téléchargement: ${err.message}`);
    }
  };

    return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          💾 <span className="text-[#E50914]">Sauvegarde</span>
        </h1>
        <p className="text-gray-400">Sélectionnez une période et téléchargez vos données</p>
      </div>

      {/* Calendrier professionnel */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl border border-gray-700 p-6 shadow-2xl">
        <CalendarPro
          startDate={startDate}
          endDate={endDate}
          onChange={(start, end) => {
            setStartDate(start);
            setEndDate(end);
          }}
        />
        
        {/* Bouton de téléchargement pour la période */}
        {startDate && endDate && (
          <div className="mt-6 pt-6 border-t border-gray-700">
          <button
              onClick={() => {
                setShowSelectiveModal(true);
                // Pré-remplir le nom avec la période
                const startStr = startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
                const endStr = endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
                setBackupForm({
                  ...backupForm,
                  name: `Sauvegarde du ${startStr} au ${endStr}`,
                  description: `Export des données de la période sélectionnée`
                });
              }}
            disabled={actionLoading}
              className="w-full px-6 py-4 bg-gradient-to-r from-[#E50914] to-[#b00710] text-white rounded-lg hover:from-[#b00710] hover:to-[#E50914] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-semibold text-lg shadow-lg hover:shadow-[#E50914]/50"
            >
              <span className="text-2xl">📥</span>
              <span>Télécharger cette période</span>
                </button>
          </div>
        )}
      </div>


      {/* Modal Sauvegarde Sélective */}
      {showSelectiveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg border border-gray-800 max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">📥 Télécharger la Sauvegarde</h3>
                <button
                  onClick={() => {
                    setShowSelectiveModal(false);
                    setBackupForm({
                      name: '',
                      description: '',
                      options: {
                        includeUsers: true,
                        includeScores: true,
                        includeSettings: true,
                        includeLogs: true,
                        dateRange: { start: '', end: '' },
                        userIds: [],
                        logLevels: [],
                        logCategories: []
                      }
                    });
                    setSelectedFormat('json');
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nom de la sauvegarde</label>
                  <input
                    type="text"
                    value={backupForm.name}
                    onChange={(e) => setBackupForm({ ...backupForm, name: e.target.value })}
                    placeholder="Ex: Sauvegarde Octobre 2025"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description (optionnelle)</label>
                  <textarea
                    value={backupForm.description}
                    onChange={(e) => setBackupForm({ ...backupForm, description: e.target.value })}
                    placeholder="Description de la sauvegarde..."
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] focus:border-transparent resize-none"
                  />
                </div>
                
                {/* Choix du format */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Format de téléchargement</label>
                  <div className="flex gap-3">
                    {/* Option JSON */}
                    <button
                      type="button"
                      onClick={() => setSelectedFormat('json')}
                      className={`
                        flex-1 flex items-center gap-3 p-3 rounded-lg border-2 transition-all
                        ${selectedFormat === 'json' 
                          ? 'border-purple-500 bg-purple-500/10' 
                          : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'}
                      `}
                    >
                      {/* Icône JSON */}
                      <div className={`
                        flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-colors
                        ${selectedFormat === 'json' ? 'bg-purple-500/20' : 'bg-gray-700/50'}
                      `}>
                        <svg className={`w-5 h-5 ${selectedFormat === 'json' ? 'text-purple-400' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                </div>
                      
                      <div className="flex-1 text-left">
                        <div className="font-semibold text-white text-sm mb-0.5">JSON</div>
                        <div className="text-xs text-gray-400">Structuré & lisible</div>
              </div>
              
                      {/* Check icon */}
                      {selectedFormat === 'json' && (
                        <svg className="w-5 h-5 text-purple-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                        </svg>
                      )}
                </button>

                    {/* Option CSV */}
                <button
                      type="button"
                      onClick={() => setSelectedFormat('csv')}
                      className={`
                        flex-1 flex items-center gap-3 p-3 rounded-lg border-2 transition-all
                        ${selectedFormat === 'csv' 
                          ? 'border-green-500 bg-green-500/10' 
                          : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'}
                      `}
                    >
                      {/* Icône CSV */}
                      <div className={`
                        flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-colors
                        ${selectedFormat === 'csv' ? 'bg-green-500/20' : 'bg-gray-700/50'}
                      `}>
                        <svg className={`w-5 h-5 ${selectedFormat === 'csv' ? 'text-green-400' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
              </div>
              
                      <div className="flex-1 text-left">
                        <div className="font-semibold text-white text-sm mb-0.5">CSV</div>
                        <div className="text-xs text-gray-400">Excel & tableurs</div>
                </div>
                
                      {/* Check icon */}
                      {selectedFormat === 'csv' && (
                        <svg className="w-5 h-5 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                        </svg>
                      )}
                    </button>
                    </div>
                  </div>
                  
                {/* Info sur la période sélectionnée */}
                {startDate && endDate && (
                  <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-700/40 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                          <span className="text-xl">📅</span>
                      </div>
                    </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-blue-300 mb-1">Période sélectionnée</p>
                        <p className="text-white font-medium text-sm">
                          Du {startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} au {endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <p className="text-xs text-blue-400 mt-1">
                          📊 {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1} jour(s)
                        </p>
                  </div>
                </div>
                  </div>
                )}
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowSelectiveModal(false);
                    setBackupForm({
                      name: '',
                      description: '',
                      options: {
                        includeUsers: true,
                        includeScores: true,
                        includeSettings: true,
                        includeLogs: true,
                        dateRange: { start: '', end: '' },
                        userIds: [],
                        logLevels: [],
                        logCategories: []
                      }
                    });
                    setSelectedFormat('json');
                  }}
                  className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreateSelectiveBackup}
                  disabled={actionLoading || !backupForm.name}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-[#E50914] to-[#b00710] text-white rounded-lg hover:from-[#b00710] hover:to-[#E50914] transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg"
                >
                  {actionLoading ? '⏳ Création...' : `📥 Télécharger ${selectedFormat.toUpperCase()}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}