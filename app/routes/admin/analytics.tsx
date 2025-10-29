import { useState, useEffect } from 'react';
import type { Route } from "./+types/admin/analytics";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  getAnalyticsData,
  getScoreEvolution,
  getUserActivity
} from '../../services/adminService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export function meta({}: Route.MetaArgs) {
  return [
    { name: "description", content: "Analytics et statistiques avancées" },
  ];
}

export default function AdminAnalytics() {
  const [period, setPeriod] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [scoreEvolution, setScoreEvolution] = useState<any>(null);
  const [userActivity, setUserActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalyticsData();
  }, [period]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const [analytics, evolution, activity] = await Promise.all([
        getAnalyticsData(period),
        getScoreEvolution(period),
        getUserActivity(period)
      ]);
      
      setAnalyticsData(analytics);
      setScoreEvolution(evolution);
      setUserActivity(activity);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case '7d': return '7 derniers jours';
      case '30d': return '30 derniers jours';
      case '90d': return '90 derniers jours';
      default: return '7 derniers jours';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#E50914]"></div>
        <p className="mt-4 text-gray-400">Chargement des analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            📈 <span className="text-[#E50914]">Analytics</span>
          </h1>
          <p className="text-gray-400">Statistiques avancées et graphiques</p>
        </div>
        <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-6 py-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  // Configuration des graphiques
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#ffffff'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#E50914',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: { color: '#9CA3AF' },
        grid: { color: 'rgba(156, 163, 175, 0.1)' }
      },
      y: {
        ticks: { color: '#9CA3AF' },
        grid: { color: 'rgba(156, 163, 175, 0.1)' }
      }
    }
  };

  // Données pour le graphique d'évolution des scores
  const scoreEvolutionData = scoreEvolution?.evolution ? {
    labels: scoreEvolution.evolution.map((item: any) => 
      new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
    ),
    datasets: [
      {
        label: 'Score Moyen',
        data: scoreEvolution.evolution.map((item: any) => item.avgScore),
        borderColor: '#E50914',
        backgroundColor: 'rgba(229, 9, 20, 0.1)',
        tension: 0.4
      },
      {
        label: 'Score Max',
        data: scoreEvolution.evolution.map((item: any) => item.maxScore),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4
      }
    ]
  } : null;

  // Données pour le graphique d'activité horaire
  const hourlyActivityData = userActivity?.hourlyActivity ? {
    labels: userActivity.hourlyActivity.map((item: any) => `${item._id}h`),
    datasets: [
      {
        label: 'Parties jouées',
        data: userActivity.hourlyActivity.map((item: any) => item.count),
        backgroundColor: 'rgba(229, 9, 20, 0.8)',
        borderColor: '#E50914',
        borderWidth: 1
      }
    ]
  } : null;

  // Données pour le graphique de distribution des scores
  const scoreDistributionData = analyticsData?.scoreDistribution ? {
    labels: analyticsData.scoreDistribution.map((item: any) => {
      if (item.range === '1000+') return '1000+';
      return `${item.range}-${item.range === 0 ? 99 : item.range === 100 ? 199 : item.range === 200 ? 499 : item.range === 500 ? 999 : '∞'}`;
    }),
    datasets: [
      {
        data: analyticsData.scoreDistribution.map((item: any) => item.count),
        backgroundColor: [
          '#E50914',
          '#F59E0B',
          '#10B981',
          '#3B82F6',
          '#8B5CF6'
        ],
        borderWidth: 0
      }
    ]
  } : null;

  return (
    <div className="space-y-8">
      {/* En-tête avec filtres */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            📈 <span className="text-[#E50914]">Analytics</span>
          </h1>
          <p className="text-gray-400">Statistiques avancées et graphiques</p>
        </div>
        
        <div className="flex space-x-2">
          {['7d', '30d', '90d'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                period === p
                  ? 'bg-[#E50914] text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {getPeriodLabel(p)}
            </button>
          ))}
        </div>
      </div>

      {/* Métriques principales */}
      {analyticsData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Parties</p>
                <p className="text-3xl font-bold text-white">{analyticsData.statistics.totalGames}</p>
              </div>
              <div className="text-3xl">🎮</div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Nouveaux Utilisateurs</p>
                <p className="text-3xl font-bold text-white">{analyticsData.statistics.newUsers}</p>
              </div>
              <div className="text-3xl">👥</div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Score Moyen</p>
                <p className="text-3xl font-bold text-white">{analyticsData.statistics.averageScore}</p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
        </div>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Évolution des scores */}
        {scoreEvolutionData && (
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <h3 className="text-xl font-bold mb-4">📈 Évolution des Scores</h3>
            <Line data={scoreEvolutionData} options={chartOptions} />
          </div>
        )}

        {/* Distribution des scores */}
        {scoreDistributionData && (
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <h3 className="text-xl font-bold mb-4">🎯 Distribution des Scores</h3>
            <Doughnut 
              data={scoreDistributionData} 
              options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  legend: {
                    position: 'bottom' as const,
                    labels: { color: '#ffffff' }
                  }
                }
              }} 
            />
          </div>
        )}

        {/* Activité horaire */}
        {hourlyActivityData && (
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <h3 className="text-xl font-bold mb-4">⏰ Activité par Heure</h3>
            <Bar data={hourlyActivityData} options={chartOptions} />
          </div>
        )}

        {/* Top Scores */}
        {analyticsData?.topScores && (
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <h3 className="text-xl font-bold mb-4">🏆 Top Scores ({getPeriodLabel(period)})</h3>
            <div className="space-y-3">
              {analyticsData.topScores.map((score: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg font-bold text-[#E50914]">#{index + 1}</span>
                    <span className="text-white">{score.pseudo}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-white">{score.score}</div>
                    <div className="text-sm text-gray-400">
                      {new Date(score.date).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Utilisateurs les plus actifs */}
      {userActivity?.mostActiveUsers && (
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
          <h3 className="text-xl font-bold mb-4">🔥 Utilisateurs les Plus Actifs ({getPeriodLabel(period)})</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-400">Rang</th>
                  <th className="text-left py-3 px-4 text-gray-400">Utilisateur</th>
                  <th className="text-left py-3 px-4 text-gray-400">Parties</th>
                  <th className="text-left py-3 px-4 text-gray-400">Score Moyen</th>
                  <th className="text-left py-3 px-4 text-gray-400">Meilleur Score</th>
                </tr>
              </thead>
              <tbody>
                {userActivity.mostActiveUsers.map((user: any, index: number) => (
                  <tr key={index} className="border-b border-gray-800/50">
                    <td className="py-3 px-4 text-[#E50914] font-bold">#{index + 1}</td>
                    <td className="py-3 px-4 text-white">{user.pseudo}</td>
                    <td className="py-3 px-4 text-white">{user.totalGames}</td>
                    <td className="py-3 px-4 text-white">{user.avgScore}</td>
                    <td className="py-3 px-4 text-[#E50914] font-bold">{user.bestScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
