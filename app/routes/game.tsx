import { useNavigate } from 'react-router';
import { useEffect } from 'react';
import type { Route } from "./+types/game";
import { useAuth } from '../context/AuthContext';
import { SnakeGame } from '../components/SnakeGame';

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Jouer - Snake Game" },
    { name: "description", content: "Jouez au Snake Game" },
  ];
}

export default function Game() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // Rediriger vers login si pas d'utilisateur
  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-white text-xl">Redirection...</div>
      </div>
    );
  }

  return <SnakeGame />;
}

