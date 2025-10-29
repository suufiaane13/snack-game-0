import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../lib/axios';

interface User {
  id: string;
  pseudo: string;
  email: string;
  bestScore: number;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (pseudo: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateBestScore: (score: number) => void;
  updateProfile: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Charger l'utilisateur depuis le localStorage au démarrage
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          // Vérifier le token en récupérant le profil
          const { data } = await axios.get('/auth/profile');
          setUser(data.user);
        } catch (error) {
          // Token invalide
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await axios.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la connexion');
    }
  };

  const register = async (pseudo: string, email: string, password: string) => {
    try {
      const { data } = await axios.post('/auth/register', { pseudo, email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'inscription');
    }
  };

  const logout = async () => {
    try {
      // Nettoyer le localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Mettre à jour l'état utilisateur
      setUser(null);
      
      // Optionnel : appeler une API de déconnexion côté serveur
      // await axios.post('/auth/logout');
      
      // Rediriger vers la page de connexion
      window.location.href = '/login';
      
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, on nettoie côté client
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      // Rediriger même en cas d'erreur
      window.location.href = '/login';
    }
  };

  const updateBestScore = (score: number) => {
    if (user && score > user.bestScore) {
      const updatedUser = { ...user, bestScore: score };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const updateProfile = async (email: string) => {
    try {
      const { data } = await axios.put('/auth/profile', { email });
      const updatedUser = { ...user, email: data.user.email };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du profil');
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      await axios.put('/auth/change-password', { 
        currentPassword, 
        newPassword 
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors du changement de mot de passe');
    }
  };

  const deleteAccount = async () => {
    try {
      // Appeler l'API pour supprimer le compte
      await axios.delete('/auth/account');
      
      // Nettoyer le localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Mettre à jour l'état utilisateur
      setUser(null);
      
      // Rediriger vers la page d'accueil
      window.location.href = '/';
      
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du compte');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateBestScore, updateProfile, changePassword, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

