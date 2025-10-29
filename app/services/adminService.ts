import axios from '../lib/axios';

// Obtenir les statistiques du dashboard
export const getDashboardStats = async (): Promise<any> => {
  try {
    const { data } = await axios.get('/admin/dashboard');
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques');
  }
};

// Obtenir tous les utilisateurs
export const getAllUsers = async (page: number = 1, limit: number = 20): Promise<any> => {
  try {
    const { data } = await axios.get('/admin/users', {
      params: { page, limit }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs');
  }
};

// Obtenir les détails d'un utilisateur
export const getUserDetails = async (userId: string): Promise<any> => {
  try {
    const { data } = await axios.get(`/admin/users/${userId}`);
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des détails');
  }
};

// Supprimer un utilisateur
export const deleteUser = async (userId: string): Promise<void> => {
  try {
    await axios.delete(`/admin/users/${userId}`);
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur');
  }
};

// Réinitialiser tous les scores
export const resetAllScores = async (): Promise<void> => {
  try {
    await axios.delete('/admin/scores/reset');
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la réinitialisation des scores');
  }
};

// Obtenir les données analytics générales
export const getAnalyticsData = async (period: string = '7d'): Promise<any> => {
  try {
    const { data } = await axios.get('/admin/analytics', {
      params: { period }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des analytics');
  }
};

// Obtenir l'évolution des scores
export const getScoreEvolution = async (period: string = '7d'): Promise<any> => {
  try {
    const { data } = await axios.get('/admin/analytics/scores', {
      params: { period }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de l\'évolution des scores');
  }
};

// Obtenir l'activité des utilisateurs
export const getUserActivity = async (period: string = '7d'): Promise<any> => {
  try {
    const { data } = await axios.get('/admin/analytics/activity', {
      params: { period }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de l\'activité');
  }
};

// Obtenir les paramètres du jeu
export const getGameSettings = async (): Promise<any> => {
  try {
    const { data } = await axios.get('/admin/settings');
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des paramètres');
  }
};

// Mettre à jour les paramètres du jeu
export const updateGameSettings = async (settings: any): Promise<any> => {
  try {
    const { data } = await axios.put('/admin/settings', settings);
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour des paramètres');
  }
};

// Types pour les logs
export interface Log {
  _id: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  category: 'auth' | 'game' | 'admin' | 'system' | 'user';
  userId?: string;
  userEmail?: string;
  userPseudo?: string;
  action?: string;
  details?: any;
  ip?: string;
  userAgent?: string;
  timestamp: string;
}

export interface LogStats {
  period: string;
  startDate: string;
  endDate: string;
  stats: {
    levelStats: Array<{ _id: string; count: number }>;
    categoryStats: Array<{ _id: string; count: number }>;
    dailyActivity: Array<{ _id: { year: number; month: number; day: number }; count: number }>;
    topUsers: Array<{ _id: string; count: number; userPseudo: string }>;
  };
}

export interface LogsResponse {
  logs: Log[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalLogs: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Obtenir les logs avec filtres
export const getLogs = async (params: {
  page?: number;
  limit?: number;
  level?: string;
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  userId?: string;
} = {}): Promise<LogsResponse> => {
  try {
    const { data } = await axios.get('/admin/logs', {
      params
    });
    
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des logs');
  }
};

// Obtenir les statistiques des logs
export const getLogStats = async (period: string = '7d'): Promise<LogStats> => {
  try {
    const { data } = await axios.get('/admin/logs/stats', {
      params: { period }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques des logs');
  }
};

// Nettoyer les anciens logs
export const cleanOldLogs = async (days: number = 30): Promise<any> => {
  try {
    const { data } = await axios.delete('/admin/logs/clean', {
      params: { days }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors du nettoyage des logs');
  }
};

// Types pour les sauvegardes
export interface Backup {
  id: string;
  name: string;
  description?: string;
  type: 'full' | 'selective' | 'automatic';
  status: 'pending' | 'completed' | 'failed';
  size: number;
  createdAt: string;
  createdBy: {
    _id: string;
    pseudo: string;
    email: string;
  };
  metadata: {
    totalUsers: number;
    totalScores: number;
    totalLogs: number;
    dateRange?: {
      start: string;
      end: string;
    };
    filters?: any;
  };
}

export interface BackupStats {
  stats: {
    totalBackups: number;
    totalSize: number;
    completedBackups: number;
    failedBackups: number;
  };
  typeStats: Array<{
    _id: string;
    count: number;
    totalSize: number;
  }>;
  recentBackups: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    size: number;
    createdAt: string;
    createdBy: {
      _id: string;
      pseudo: string;
    };
  }>;
}

export interface ExportOptions {
  includeUsers?: boolean;
  includeScores?: boolean;
  includeSettings?: boolean;
  includeLogs?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  userIds?: string[];
  logLevels?: string[];
  logCategories?: string[];
}

// Créer une sauvegarde complète
export const createFullBackup = async (name?: string, description?: string): Promise<any> => {
  try {
    const { data } = await axios.post('/admin/backup/export/full', {
      name,
      description
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la création de la sauvegarde complète');
  }
};

// Créer une sauvegarde sélective
export const createSelectiveBackup = async (name?: string, description?: string, options?: ExportOptions): Promise<any> => {
  try {
    const { data } = await axios.post('/admin/backup/export/selective', {
      name,
      description,
      options
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la création de la sauvegarde sélective');
  }
};

// Obtenir l'historique des sauvegardes
export const getBackupHistory = async (page: number = 1, limit: number = 10, type?: string, status?: string): Promise<{ backups: Backup[]; pagination: any }> => {
  try {
    const { data } = await axios.get('/admin/backup/history', {
      params: { page, limit, type, status }
    });
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de l\'historique des sauvegardes');
  }
};

// Télécharger une sauvegarde (JSON)
export const downloadBackup = async (id: string): Promise<Blob> => {
  try {
    const response = await axios.get(`/admin/backup/download/${id}`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors du téléchargement de la sauvegarde');
  }
};

// Télécharger une sauvegarde en CSV
export const downloadBackupCSV = async (id: string): Promise<Blob> => {
  try {
    const response = await axios.get(`/admin/backup/download-csv/${id}`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors du téléchargement CSV de la sauvegarde');
  }
};

// Supprimer une sauvegarde
export const deleteBackup = async (id: string): Promise<any> => {
  try {
    const { data } = await axios.delete(`/admin/backup/${id}`);
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de la sauvegarde');
  }
};

// Obtenir les statistiques des sauvegardes
export const getBackupStats = async (): Promise<BackupStats> => {
  try {
    const { data } = await axios.get('/admin/backup/stats');
    return data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques de sauvegarde');
  }
};

