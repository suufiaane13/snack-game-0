import { useState, useEffect } from 'react';
import type { Route } from "./+types/admin";
import {
  getDashboardStats,
} from '../../services/adminService';

export function meta({}: Route.MetaArgs) {
  return [
    { name: "description", content: "Tableau de bord administrateur" },
  ];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const statsData = await getDashboardStats();
      setStats(statsData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#E50914]"></div>
        <p className="mt-4 text-gray-400">Chargement des statistiques...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-6 py-4 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          📊 <span className="text-[#E50914]">Dashboard</span>
        </h1>
        <p className="text-gray-400">Vue d'ensemble de l'application Snake Game</p>
      </div>

      {/* Statistiques globales */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Utilisateurs</p>
                <p className="text-3xl font-bold text-white">{stats.statistics.totalUsers}</p>
              </div>
              <div className="text-3xl">👥</div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Parties</p>
                <p className="text-3xl font-bold text-white">{stats.statistics.totalGames}</p>
              </div>
              <div className="text-3xl">🎮</div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Score Moyen</p>
                <p className="text-3xl font-bold text-white">{stats.statistics.averageScore}</p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
        </div>
      )}

      {/* Top 10 des joueurs */}
      {stats && stats.topPlayers && (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
          <h2 className="text-xl font-bold mb-4">🏆 Top 10 des Joueurs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.topPlayers.map((player: any) => (
              <div
                key={player.rank}
                className="flex items-center justify-between p-4 bg-gray-800 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {player.rank === 1 && '🥇'}
                    {player.rank === 2 && '🥈'}
                    {player.rank === 3 && '🥉'}
                    {player.rank > 3 && `#${player.rank}`}
                  </span>
                  <span className="font-semibold">{player.pseudo}</span>
                </div>
                <span className="text-xl font-bold text-[#E50914]">
                  {player.bestScore}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activité récente */}
      {stats && (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
          <h2 className="text-xl font-bold mb-4">📈 Activité Récente</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold mb-2">🎮 Parties Jouées (7 derniers jours)</h3>
              <p className="text-2xl font-bold text-[#E50914]">{stats.statistics.recentGames}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold mb-2">👥 Nouveaux Utilisateurs (7 derniers jours)</h3>
              <p className="text-2xl font-bold text-[#E50914]">{stats.statistics.newUsers}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
