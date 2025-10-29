import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import type { Route } from "./+types/profile";
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { ConfirmModal, DeleteAccountModal } from '../components/Modal';

export const meta: Route.MetaFunction = () => {
  return [
    { title: "Profil - Snake Game" },
    { name: "description", content: "Gérez votre profil et vos statistiques de jeu" },
  ];
};

export default function Profile() {
  const { user, logout, updateProfile, changePassword, deleteAccount, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [editForm, setEditForm] = useState({
    pseudo: user?.pseudo || '',
    email: user?.email || ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    if (user) {
      setEditForm({
        pseudo: user.pseudo,
        email: user.email
      });
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
    setError('');
  };

  const handleSave = async () => {
    setError('');
    setLoading(true);
    
    try {
      await updateProfile(editForm.email);
      setIsEditing(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditForm({
      pseudo: user?.pseudo || '',
      email: user?.email || ''
    });
    setIsEditing(false);
    setError('');
  };

  const handlePasswordChange = () => {
    setIsChangingPassword(true);
    setPasswordError('');
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handlePasswordSave = async () => {
    setPasswordError('');
    setPasswordLoading(true);
    
    try {
      // Validation côté client
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        throw new Error('Les mots de passe ne correspondent pas');
      }
      
      if (passwordForm.newPassword.length < 6) {
        throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
      }

      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setIsChangingPassword(false);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err: any) {
      setPasswordError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handlePasswordCancel = () => {
    setIsChangingPassword(false);
    setPasswordError('');
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handleDeleteAccount = async () => {
    setShowDeleteModal(true);
  };

  const confirmDeleteAccount = async () => {
    setDeleteLoading(true);
    
    try {
      await deleteAccount();
    } catch (err: any) {
      alert(`Erreur lors de la suppression du compte : ${err.message}`);
    } finally {
      setDeleteLoading(false);
      setShowDeleteModal(false);
    }
  };

  // Afficher un loader pendant le chargement
  if (authLoading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="text-white text-xl">Chargement...</div>
          </div>
        </div>
      </div>
    );
  }

  // Rediriger si pas d'utilisateur après le chargement
  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#E50914] mb-4">Accès Refusé</h1>
            <p className="text-gray-400 mb-6">Vous devez être connecté pour accéder à votre profil</p>
            <Link 
              to="/login" 
              className="px-6 py-3 bg-[#E50914] text-white font-semibold rounded-lg hover:bg-[#b8070f] transition-colors"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[#E50914] mb-4">👤 Mon Profil</h1>
          <p className="text-gray-400">Gérez vos informations et statistiques</p>
        </div>

        {/* Informations Personnelles */}
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center">
            <span className="mr-2">📝</span>
            Informations Personnelles
          </h2>

          {isEditing ? (
            <div className="space-y-4">
              {error && (
                <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pseudo
                  </label>
                  <input
                    type="text"
                    value={editForm.pseudo}
                    disabled
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-400 cursor-not-allowed opacity-75"
                  />
                </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none transition-colors"
                />
              </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="px-4 py-2 bg-[#E50914] text-white font-semibold rounded-lg hover:bg-[#b8070f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? '⏳ Sauvegarde...' : '💾 Sauvegarder'}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={loading}
                    className="px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ❌ Annuler
                  </button>
                </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-16 h-16 bg-gradient-to-r from-[#E50914] to-red-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xl font-semibold">
                    {user.pseudo.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{user.pseudo}</h3>
                  <p className="text-gray-400">{user.email}</p>
                  <p className="text-sm text-[#E50914]">Membre depuis {new Date().getFullYear()}</p>
                </div>
              </div>
              
              {/* Meilleur Score */}
              <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Meilleur Score</p>
                    <p className="text-3xl font-bold text-[#E50914]">{user.bestScore}</p>
                  </div>
                  <div className="text-4xl">🏆</div>
                </div>
              </div>
              <button
                onClick={handleEdit}
                className="w-full px-4 py-2 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
              >
                ✏️ Modifier mes informations
              </button>
            </div>
          )}
        </div>

        {/* Changement de Mot de Passe */}
        <div className="mt-8 bg-gray-900 rounded-lg border border-gray-800 p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center">
            <span className="mr-2">🔒</span>
            Sécurité du Compte
          </h2>

          {isChangingPassword ? (
            <div className="space-y-4">
              {passwordError && (
                <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
                  {passwordError}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Mot de passe actuel
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirmer le nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-[#E50914] focus:outline-none transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handlePasswordSave}
                  disabled={passwordLoading}
                  className="px-4 py-2 bg-[#E50914] text-white font-semibold rounded-lg hover:bg-[#b8070f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {passwordLoading ? '⏳ Sauvegarde...' : '💾 Changer le mot de passe'}
                </button>
                <button
                  onClick={handlePasswordCancel}
                  disabled={passwordLoading}
                  className="px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ❌ Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-gray-400 mb-4">Protégez votre compte avec un mot de passe sécurisé</p>
              <button
                onClick={handlePasswordChange}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 mx-auto"
              >
                <span>🔒</span>
                <span>Changer le mot de passe</span>
              </button>
            </div>
          )}
        </div>

        {/* Actions de Compte */}
        <div className="mt-8 bg-gray-900 rounded-lg border border-gray-800 p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center">
            <span className="mr-2">⚙️</span>
            Actions de Compte
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={async () => {
                try {
                  await logout();
                } catch (error) {
                  console.error('Erreur lors de la déconnexion:', error);
                }
              }}
              className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
            >
              <span>🚪</span>
              <span>Se Déconnecter</span>
            </button>
            
            <button
              onClick={handleDeleteAccount}
              disabled={deleteLoading}
              className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{deleteLoading ? '⏳' : '🗑️'}</span>
              <span>{deleteLoading ? 'Suppression...' : 'Supprimer le Compte'}</span>
            </button>
          </div>
        </div>
      </main>
      
      {/* Modal de confirmation de suppression */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDeleteAccount}
        userPseudo={user?.pseudo || ''}
        userBestScore={user?.bestScore || 0}
        isLoading={deleteLoading}
      />
    </div>
  );
}