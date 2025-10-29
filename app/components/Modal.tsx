import { useEffect, useState } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal = ({ isOpen, onClose, title, children, className = '' }: ModalProps) => {
  // Fermer le modal avec Escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Empêcher le scroll du body quand le modal est ouvert
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={`relative bg-gray-900 border border-gray-700 rounded-lg shadow-2xl max-w-md w-full mx-4 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-800"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: string;
  isLoading?: boolean;
}

export const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  confirmButtonClass = 'bg-red-600 hover:bg-red-700',
  isLoading = false
}: ConfirmModalProps) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        <p className="text-gray-300 leading-relaxed">{message}</p>
        
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${confirmButtonClass}`}
          >
            {isLoading ? '⏳ Chargement...' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
};

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userPseudo: string;
  userBestScore: number;
  isLoading?: boolean;
}

export const DeleteAccountModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  userPseudo,
  userBestScore,
  isLoading = false
}: DeleteAccountModalProps) => {
  const [confirmationText, setConfirmationText] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (confirmationText !== 'SUPPRIMER') {
      setError('Vous devez taper "SUPPRIMER" pour confirmer la suppression');
      return;
    }
    setError('');
    onConfirm();
  };

  const handleClose = () => {
    setConfirmationText('');
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="🗑️ Supprimer le compte">
      <div className="space-y-4">
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-red-400 text-xl">⚠️</span>
            <span className="text-red-400 font-semibold">Action Irréversible</span>
          </div>
          <p className="text-gray-300 text-sm">
            Cette action supprimera définitivement votre compte <strong>"{userPseudo}"</strong> et toutes les données associées.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-white font-medium">Données qui seront supprimées :</h4>
          <ul className="text-gray-300 text-sm space-y-1 ml-4">
            <li>• Toutes vos données personnelles</li>
            <li>• Votre meilleur score ({userBestScore})</li>
            <li>• Votre historique de jeu</li>
            <li>• Votre accès à l'application</li>
          </ul>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-300">
            Pour confirmer, tapez <span className="text-red-400 font-bold">SUPPRIMER</span> :
          </label>
          <input
            type="text"
            value={confirmationText}
            onChange={(e) => {
              setConfirmationText(e.target.value);
              setError('');
            }}
            placeholder="Tapez SUPPRIMER ici"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
            disabled={isLoading}
          />
          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}
        </div>
        
        <div className="flex gap-3 justify-end pt-4">
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading || confirmationText !== 'SUPPRIMER'}
            className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? '⏳ Suppression...' : '🗑️ Supprimer définitivement'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
