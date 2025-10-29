import axios from '../lib/axios';

export interface GameScore {
  userId: string;
  score: number;
  date: string;
  level?: number;
  duration?: number;
}

export interface LeaderboardEntry {
  rank: number;
  pseudo: string;
  bestScore: number;
}

// Sauvegarder un score
export const saveScore = async (score: number, level?: number, duration?: number): Promise<void> => {
  try {
    await axios.post('/users/score', { score, level, duration });
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la sauvegarde du score');
  }
};

// Obtenir les scores de l'utilisateur
export const getUserScores = async (page: number = 1, limit: number = 10): Promise<any> => {
  try {
    const { data } = await axios.get('/users/scores', {
      params: { page, limit }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des scores');
  }
};

// Obtenir le classement global
export const getLeaderboard = async (limit: number = 10): Promise<any> => {
  try {
    const { data } = await axios.get('/users/leaderboard', {
      params: { limit }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du classement');
  }
};

// Obtenir les paramètres du jeu (pour les utilisateurs normaux)
export const getGameSettings = async (): Promise<any> => {
  try {
    const { data } = await axios.get('/game/settings');
    return data;
  } catch (error: any) {
    // En cas d'erreur, retourner les paramètres par défaut
    return {
      settings: {
        gameSpeed: 150,
        speedIncrease: 5,
        pointsPerFood: 10,
        bonusMultiplier: 2,
        bonusProbability: 0.15,
        gridSize: 20,
        maxGridSize: 30,
        obstacleProbability: 0.1,
        powerUpProbability: 0.05,
        maxLives: 3,
        invincibilityDuration: 2000,
        showGrid: true,
        showScore: true,
        showTimer: true,
        soundEnabled: true,
        musicEnabled: false
      }
    };
  }
};

