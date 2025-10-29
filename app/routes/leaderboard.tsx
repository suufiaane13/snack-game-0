import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import type { Route } from "./+types/leaderboard";
import { getLeaderboard } from '../services/gameService';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Classement - Snake Game" },
    { name: "description", content: "Top des meilleurs joueurs" },
  ];
}

export default function Leaderboard() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [lastFetchTime, setLastFetchTime] = useState(0);

  const fetchLeaderboard = async () => {
    const now = Date.now();
    // Éviter les appels multiples dans un délai de 5 secondes
    if (now - lastFetchTime < 5000) {
      return;
    }
    
    try {
      setError('');
      setLastFetchTime(now);
      const data = await getLeaderboard(10);
      setLeaderboard(data.leaderboard);
      setStatistics(data.statistics);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Rafraîchir automatiquement toutes les 2 minutes (au lieu de 30 secondes)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) {
        fetchLeaderboard();
      }
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, [loading]);

  // Écouter les événements de mise à jour de score avec délai
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const handleScoreUpdate = () => {
      // Délai de 2 secondes pour éviter les appels multiples rapides
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (!loading) {
          fetchLeaderboard();
        }
      }, 2000);
    };

    window.addEventListener('scoreUpdated', handleScoreUpdate);
    return () => {
      window.removeEventListener('scoreUpdated', handleScoreUpdate);
      clearTimeout(timeoutId);
    };
  }, [loading]);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-4">
          <h1 className="text-5xl font-bold">
            🏆 <span className="text-[#E50914]">Classement</span> Global
          </h1>
        </div>
        <p className="text-center text-gray-400 mb-12">
          Les meilleurs joueurs du Snake Game
        </p>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#E50914]"></div>
            <p className="mt-4 text-gray-400">Chargement...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-6 py-4 rounded-lg">
            {error}
          </div>
        ) : (
          <>
            {/* Statistiques globales */}
            {statistics && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
                  <div className="text-3xl font-bold text-[#E50914]">
                    {statistics.totalUsers}
                  </div>
                  <div className="text-gray-400 mt-2">Joueurs inscrits</div>
                </div>
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
                  <div className="text-3xl font-bold text-[#E50914]">
                    {statistics.totalGames}
                  </div>
                  <div className="text-gray-400 mt-2">Parties jouées</div>
                </div>
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
                  <div className="text-3xl font-bold text-[#E50914]">
                    {Math.round(statistics.averageScore)}
                  </div>
                  <div className="text-gray-400 mt-2">Score moyen</div>
                </div>
              </div>
            )}

            {/* Classement */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Rang
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Joueur
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">
                      Meilleur Score
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {leaderboard.map((entry) => (
                    <tr
                      key={entry.rank}
                      className={`hover:bg-gray-800 transition-colors ${
                        user?.pseudo === entry.pseudo ? 'bg-gray-800 bg-opacity-50' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {entry.rank === 1 && <span className="text-2xl mr-2">🥇</span>}
                          {entry.rank === 2 && <span className="text-2xl mr-2">🥈</span>}
                          {entry.rank === 3 && <span className="text-2xl mr-2">🥉</span>}
                          <span
                            className={`font-semibold ${
                              entry.rank <= 3 ? 'text-[#E50914]' : 'text-gray-400'
                            }`}
                          >
                            #{entry.rank}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium">
                          {entry.pseudo}
                          {user?.pseudo === entry.pseudo && (
                            <span className="ml-2 text-xs text-[#E50914]">(Vous)</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-xl font-bold text-[#E50914]">
                          {entry.bestScore}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {leaderboard.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  Aucun score enregistré pour le moment
                </div>
              )}
            </div>

            {!user && (
              <div className="mt-8 text-center bg-gray-900 p-8 rounded-lg border border-gray-800">
                <p className="text-gray-400 mb-4">
                  Connectez-vous pour sauvegarder vos scores et apparaître dans le classement !
                </p>
                <Link
                  to="/register"
                  className="inline-block px-8 py-3 bg-[#E50914] text-white font-semibold rounded-lg hover:bg-[#b8070f] transition-colors"
                >
                  S'inscrire maintenant
                </Link>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

