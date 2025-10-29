import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { saveScore, getGameSettings } from '../services/gameService';
import { Navbar } from './Navbar';

interface Position {
  x: number;
  y: number;
}

interface Food extends Position {
  type: 'normal' | 'bonus';
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

// Paramètres par défaut (seront remplacés par les paramètres de configuration)
const DEFAULT_GRID_SIZE = 20;
const DEFAULT_INITIAL_SPEED = 150;
const DEFAULT_POINTS_PER_FOOD = 10;

// Taille responsive du canvas
const getCanvasSize = (gridSize: number, maxGridSize: number = 30) => {
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;
  
  // Calculer la taille optimale basée sur maxGridSize
  const optimalCellSize = Math.max(15, Math.min(25, 600 / maxGridSize)); // Cellule entre 15-25px
  const optimalCanvasSize = gridSize * optimalCellSize;
  
  // Mobile (jusqu'à 768px)
  if (screenWidth <= 768) {
    const maxWidth = Math.min(screenWidth - 32, 320); // 32px de padding
    const cellSize = Math.floor(maxWidth / gridSize);
    return {
      width: maxWidth,
      height: maxWidth, // Carré parfait
      cellSize: Math.max(cellSize, 10) // Minimum 10px par cellule
    };
  }
  
  // Tablet (768px à 1024px)
  if (screenWidth <= 1024) {
    const maxWidth = Math.min(screenWidth * 0.4, 400);
    const cellSize = Math.floor(maxWidth / gridSize);
    return {
      width: maxWidth,
      height: maxWidth,
      cellSize: Math.max(cellSize, 12) // Minimum 12px par cellule
    };
  }
  
  // Desktop (plus de 1024px) - Utiliser la taille optimale
  const finalSize = Math.min(optimalCanvasSize, 500); // Maximum 500px
  return {
    width: finalSize,
    height: finalSize,
    cellSize: Math.floor(finalSize / gridSize)
  };
};

// Sons du jeu
let audioContext: AudioContext | null = null;
let soundEnabled = false;

const initAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  soundEnabled = true;
};

const playSound = (soundType: 'eat' | 'gameOver', soundEnabled: boolean) => {
  if (!soundEnabled || !audioContext) return;
  
  try {
    switch (soundType) {
      case 'eat':
        // Son de manger (fréquence montante)
        const eatOscillator = audioContext.createOscillator();
        const eatGain = audioContext.createGain();
        eatOscillator.connect(eatGain);
        eatGain.connect(audioContext.destination);
        eatOscillator.frequency.setValueAtTime(200, audioContext.currentTime);
        eatOscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
        eatGain.gain.setValueAtTime(0.3, audioContext.currentTime);
        eatGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        eatOscillator.start(audioContext.currentTime);
        eatOscillator.stop(audioContext.currentTime + 0.1);
        break;
        
      case 'gameOver':
        // Son de game over (fréquence descendante)
        const gameOverOscillator = audioContext.createOscillator();
        const gameOverGain = audioContext.createGain();
        gameOverOscillator.connect(gameOverGain);
        gameOverGain.connect(audioContext.destination);
        gameOverOscillator.frequency.setValueAtTime(300, audioContext.currentTime);
        gameOverOscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.5);
        gameOverGain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gameOverGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        gameOverOscillator.start(audioContext.currentTime);
        gameOverOscillator.stop(audioContext.currentTime + 0.5);
        break;
    }
  } catch (error) {
    console.warn('Erreur audio:', error);
  }
};

// Effet de particules pour la fête
const createParticles = (canvas: HTMLCanvasElement, x: number, y: number, cellSize: number) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const particles = [];
  for (let i = 0; i < 20; i++) {
    particles.push({
      x: x * cellSize + cellSize / 2,
      y: y * cellSize + cellSize / 2,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 1,
      decay: 0.02,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`
    });
  }

  const animateParticles = () => {
    ctx.save();
    particles.forEach((particle, index) => {
      if (particle.life <= 0) {
        particles.splice(index, 1);
        return;
      }

      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= particle.decay;
      particle.vx *= 0.98;
      particle.vy *= 0.98;

      ctx.globalAlpha = particle.life;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    if (particles.length > 0) {
      requestAnimationFrame(animateParticles);
    }
  };

  animateParticles();
};

export const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { user, updateBestScore } = useAuth();

  // Paramètres de configuration
  const [gameSettings, setGameSettings] = useState({
    gridSize: DEFAULT_GRID_SIZE,
    maxGridSize: 30,
    gameSpeed: DEFAULT_INITIAL_SPEED,
    pointsPerFood: DEFAULT_POINTS_PER_FOOD,
    bonusMultiplier: 2,
    bonusProbability: 0.15,
    speedIncrease: 5,
    showGrid: true,
    showScore: true,
    showTimer: true,
    soundEnabled: true
  });

  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Food>({ x: 15, y: 15, type: 'normal' });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [nextDirection, setNextDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [gamePaused, setGamePaused] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [scoreAnimation, setScoreAnimation] = useState<{x: number, y: number, value: number, life: number} | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [canvasSize, setCanvasSize] = useState(getCanvasSize(gameSettings.gridSize, gameSettings.maxGridSize));

  const gameLoopRef = useRef<NodeJS.Timeout>();
  const touchStartRef = useRef<Position | null>(null);
  const gameOverHandledRef = useRef<boolean>(false);
  const moveSnakeRef = useRef<boolean>(false); // Protection contre les appels multiples
  const lastMoveTimeRef = useRef<number>(0); // Timestamp du dernier mouvement
  const scoreUpdatingRef = useRef<boolean>(false); // Protection contre les mises à jour multiples du score

  // Charger les paramètres de configuration
  useEffect(() => {
    const loadGameSettings = async () => {
      try {
        const data = await getGameSettings();
        if (data.settings) {
          setGameSettings(data.settings);
          setSoundOn(data.settings.soundEnabled);
          // Recalculer la taille du canvas avec la nouvelle grille
          setCanvasSize(getCanvasSize(data.settings.gridSize, data.settings.maxGridSize));
        }
      } catch (error) {
        console.error('Erreur lors du chargement des paramètres:', error);
        // Utiliser les paramètres par défaut en cas d'erreur
      }
    };

    loadGameSettings();
  }, []);

  // Gérer le redimensionnement de la fenêtre
  useEffect(() => {
    const handleResize = () => {
      setCanvasSize(getCanvasSize(gameSettings.gridSize, gameSettings.maxGridSize));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [gameSettings.gridSize, gameSettings.maxGridSize]);

  // Mettre à jour le canvas quand la taille change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvasSize.width;
      canvas.height = canvasSize.height;
    }
  }, [canvasSize]);

  // Générer une position aléatoire pour la nourriture
  const generateFood = useCallback((snakeBody: Position[]): Food => {
    let newFood: Food;
    do {
      newFood = {
        x: Math.floor(Math.random() * gameSettings.gridSize),
        y: Math.floor(Math.random() * gameSettings.gridSize),
        type: Math.random() < gameSettings.bonusProbability ? 'bonus' : 'normal'
      };
    } while (snakeBody.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, [gameSettings.gridSize, gameSettings.bonusProbability]);

  // Vérifier les collisions
  const checkCollision = useCallback((head: Position, body: Position[]): boolean => {
    // Collision avec les murs
    if (head.x < 0 || head.x >= gameSettings.gridSize || head.y < 0 || head.y >= gameSettings.gridSize) {
      return true;
    }
    // Collision avec le corps
    return body.slice(1).some(segment => segment.x === head.x && segment.y === head.y);
  }, [gameSettings.gridSize]);

  // Calculer la vitesse actuelle basée sur le niveau
  const getCurrentSpeed = useCallback(() => {
    const speedReduction = (level - 1) * gameSettings.speedIncrease;
    return Math.max(gameSettings.gameSpeed - speedReduction, 50); // Minimum 50ms
  }, [level, gameSettings.gameSpeed, gameSettings.speedIncrease]);

  const updateScore = useCallback((points: number, foodType: 'normal' | 'bonus') => {
    if (!scoreUpdatingRef.current) {
      scoreUpdatingRef.current = true;
      
      // Calculer les points selon le type de nourriture
      const finalPoints = foodType === 'bonus' 
        ? points * gameSettings.bonusMultiplier 
        : points;
      
      setScore(prev => {
        const newScore = prev + finalPoints;
        
        // Calculer le nouveau niveau (tous les 100 points = niveau suivant)
        const newLevel = Math.floor(newScore / 100) + 1;
        if (newLevel > level) {
          setLevel(newLevel);
        }
        
        return newScore;
      });
      
      // Débloquer après un délai plus long pour être sûr
      setTimeout(() => {
        scoreUpdatingRef.current = false;
      }, 200);
    }
  }, [gameSettings.bonusMultiplier, level]);

  // Déplacer le serpent
  const moveSnake = useCallback(() => {
    const now = Date.now();
    const currentSpeed = getCurrentSpeed();
    
    // Protection contre les appels multiples avec timestamp
    if (gameOver || gamePaused || !gameStarted || moveSnakeRef.current || (now - lastMoveTimeRef.current) < currentSpeed) {
      return;
    }
    
    moveSnakeRef.current = true; // Bloquer les appels multiples
    lastMoveTimeRef.current = now; // Enregistrer le timestamp

    setDirection(nextDirection);

    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };

      // Calculer la nouvelle position de la tête
      switch (nextDirection) {
        case 'UP':
          head.y -= 1;
          break;
        case 'DOWN':
          head.y += 1;
          break;
        case 'LEFT':
          head.x -= 1;
          break;
        case 'RIGHT':
          head.x += 1;
          break;
      }

      // Vérifier les collisions
      if (checkCollision(head, prevSnake)) {
        setGameOver(true);
        playSound('gameOver', soundOn);
        
        // Vibration pour mobile
        if (navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
        
        handleGameOver();
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // Vérifier si le serpent mange la nourriture
      if (head.x === food.x && head.y === food.y) {
        updateScore(gameSettings.pointsPerFood, food.type);
        playSound('eat', soundOn);
        
        // Effet de particules
        if (canvasRef.current) {
          createParticles(canvasRef.current, food.x, food.y, canvasSize.cellSize);
        }
        
        // Vibration pour mobile
        if (navigator.vibrate) {
          navigator.vibrate(100);
        }
        
        // Animation du score
        setScoreAnimation({
          x: food.x * canvasSize.cellSize + canvasSize.cellSize / 2,
          y: food.y * canvasSize.cellSize + canvasSize.cellSize / 2,
          value: food.type === 'bonus' 
            ? gameSettings.pointsPerFood * gameSettings.bonusMultiplier 
            : gameSettings.pointsPerFood,
          life: 1
        });
        
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop(); // Retirer la queue
        // Son de mouvement supprimé - trop agaçant
      }

      return newSnake;
    });
    
    // Débloquer pour le prochain appel
    setTimeout(() => {
      moveSnakeRef.current = false;
    }, currentSpeed);
  }, [nextDirection, food, gameOver, gamePaused, gameStarted, checkCollision, generateFood, soundOn, canvasSize, getCurrentSpeed, updateScore]);

  // Gérer la fin du jeu
  const handleGameOver = async () => {
    // Protection contre les appels multiples
    if (gameOverHandledRef.current) {
      return;
    }
    gameOverHandledRef.current = true;

    if (user && score > 0) {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      try {
        await saveScore(score, 1, duration);
        updateBestScore(score);
        
        // Déclencher un événement personnalisé pour notifier la mise à jour du score
        window.dispatchEvent(new CustomEvent('scoreUpdated', { 
          detail: { score, user: user.pseudo } 
        }));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde du score:', error);
      }
    }
  };

  // Dessiner le jeu
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, cellSize } = canvasSize;

    // Effacer le canvas avec un dégradé
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#000000');
    gradient.addColorStop(1, '#1a1a1a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Dessiner la grille avec un effet subtil
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 1;
    for (let i = 0; i <= gameSettings.gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(width, i * cellSize);
      ctx.stroke();
    }

    // Dessiner le serpent avec des yeux
    snake.forEach((segment, index) => {
      const x = segment.x * cellSize + 1;
      const y = segment.y * cellSize + 1;
      const size = cellSize - 2;

      if (index === 0) {
        // Tête du serpent avec yeux
        const headGradient = ctx.createRadialGradient(
          x + size/2, y + size/2, 0,
          x + size/2, y + size/2, size/2
        );
        headGradient.addColorStop(0, '#ff4444');
        headGradient.addColorStop(1, '#E50914');
        
        ctx.fillStyle = headGradient;
        ctx.fillRect(x, y, size, size);

        // Bordure de la tête
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

        // Dessiner les yeux selon la direction
        ctx.fillStyle = '#ffffff';
        const eyeSize = Math.max(3, cellSize / 6);
        const eyeOffset = Math.max(4, cellSize / 4);
        
        switch (direction) {
          case 'UP':
            ctx.fillRect(x + size/2 - eyeSize/2, y + eyeOffset, eyeSize, eyeSize);
            ctx.fillRect(x + size/2 - eyeSize/2, y + eyeOffset + eyeSize + 2, eyeSize, eyeSize);
            break;
          case 'DOWN':
            ctx.fillRect(x + size/2 - eyeSize/2, y + size - eyeOffset - eyeSize, eyeSize, eyeSize);
            ctx.fillRect(x + size/2 - eyeSize/2, y + size - eyeOffset - eyeSize - eyeSize - 2, eyeSize, eyeSize);
            break;
          case 'LEFT':
            ctx.fillRect(x + eyeOffset, y + size/2 - eyeSize/2, eyeSize, eyeSize);
            ctx.fillRect(x + eyeOffset + eyeSize + 2, y + size/2 - eyeSize/2, eyeSize, eyeSize);
            break;
          case 'RIGHT':
            ctx.fillRect(x + size - eyeOffset - eyeSize, y + size/2 - eyeSize/2, eyeSize, eyeSize);
            ctx.fillRect(x + size - eyeOffset - eyeSize - 8, y + size/2 - eyeSize/2, eyeSize, eyeSize);
            break;
        }

        // Pupilles
        ctx.fillStyle = '#000000';
        const pupilSize = Math.max(1, cellSize / 12);
        switch (direction) {
          case 'UP':
            ctx.fillRect(x + size/2 - pupilSize/2, y + eyeOffset + 1, pupilSize, pupilSize);
            ctx.fillRect(x + size/2 - pupilSize/2, y + eyeOffset + eyeSize + 3, pupilSize, pupilSize);
            break;
          case 'DOWN':
            ctx.fillRect(x + size/2 - pupilSize/2, y + size - eyeOffset - eyeSize + 1, pupilSize, pupilSize);
            ctx.fillRect(x + size/2 - pupilSize/2, y + size - eyeOffset - eyeSize - eyeSize - 3, pupilSize, pupilSize);
            break;
          case 'LEFT':
            ctx.fillRect(x + eyeOffset + 1, y + size/2 - pupilSize/2, pupilSize, pupilSize);
            ctx.fillRect(x + eyeOffset + eyeSize + 3, y + size/2 - pupilSize/2, pupilSize, pupilSize);
            break;
          case 'RIGHT':
            ctx.fillRect(x + size - eyeOffset - eyeSize + 1, y + size/2 - pupilSize/2, pupilSize, pupilSize);
            ctx.fillRect(x + size - eyeOffset - eyeSize - eyeSize - 3, y + size/2 - pupilSize/2, pupilSize, pupilSize);
            break;
        }
      } else {
        // Corps du serpent avec effet de brillance
        const bodyGradient = ctx.createLinearGradient(x, y, x + size, y + size);
        bodyGradient.addColorStop(0, '#ff6b6b');
        bodyGradient.addColorStop(0.5, '#ff4444');
        bodyGradient.addColorStop(1, '#ff6b6b');
        
        ctx.fillStyle = bodyGradient;
        ctx.fillRect(x, y, size, size);

        // Effet de brillance sur le corps
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(x + 2, y + 2, size - 4, 2);
      }
    });

    // Dessiner la nourriture avec effet de pulsation
    const time = Date.now() * 0.005;
    const pulseSize = Math.sin(time) * 2 + cellSize / 2 - 2;
    
    // Couleur selon le type de nourriture
    if (food.type === 'bonus') {
      // Nourriture bonus - dorée avec effet de brillance
      const bonusGradient = ctx.createRadialGradient(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2, 0,
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2, pulseSize
      );
      bonusGradient.addColorStop(0, '#FFD700');
      bonusGradient.addColorStop(0.7, '#FFA500');
      bonusGradient.addColorStop(1, '#FF8C00');
      
      ctx.fillStyle = bonusGradient;
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2,
        pulseSize,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Effet de brillance dorée
      ctx.fillStyle = 'rgba(255, 215, 0, 0.9)';
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2 - 3,
        food.y * cellSize + cellSize / 2 - 3,
        pulseSize * 0.4,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Effet de scintillement
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2 + 2,
        food.y * cellSize + cellSize / 2 + 2,
        pulseSize * 0.2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      // Nourriture normale - blanche
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2,
        pulseSize,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Effet de brillance sur la nourriture normale
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2 - 3,
        food.y * cellSize + cellSize / 2 - 3,
        pulseSize * 0.3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Dessiner l'animation du score
    if (scoreAnimation) {
      ctx.save();
      ctx.globalAlpha = scoreAnimation.life;
      ctx.fillStyle = '#00ff00';
      ctx.font = 'bold 16px Poppins';
      ctx.textAlign = 'center';
      ctx.fillText(
        `+${scoreAnimation.value}`,
        scoreAnimation.x,
        scoreAnimation.y - scoreAnimation.life * 20
      );
      ctx.restore();
    }

    // Dessiner le message de pause
    if (gamePaused) {
      ctx.save();
      
      // Fond semi-transparent pour le texte
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, width, height);
      
      // Texte de pause
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(24, cellSize * 1.2)}px Poppins`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Message principal
      ctx.fillText('⏸️ PAUSE', width / 2, height / 2 - 20);
      
      // Message secondaire
      ctx.font = `${Math.max(14, cellSize * 0.7)}px Poppins`;
      ctx.fillStyle = '#cccccc';
      ctx.fillText('Appuyez sur Espace pour reprendre', width / 2, height / 2 + 20);
      
      ctx.restore();
    }
  }, [snake, food, direction, scoreAnimation, gamePaused, canvasSize]);

  // Gérer les touches du clavier
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    // Empêcher le scroll de la page pour les touches de jeu
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    // Initialiser l'audio au premier clic
    if (!soundEnabled) {
      initAudio();
    }

    if (!gameStarted && !gameOver) {
      setGameStarted(true);
      setStartTime(Date.now());
      gameOverHandledRef.current = false; // Réinitialiser le flag de protection
      moveSnakeRef.current = false; // Réinitialiser le flag de protection du mouvement
    }

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (direction !== 'DOWN') setNextDirection('UP');
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (direction !== 'UP') setNextDirection('DOWN');
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (direction !== 'RIGHT') setNextDirection('LEFT');
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (direction !== 'LEFT') setNextDirection('RIGHT');
        break;
      case ' ':
        if (gameStarted && !gameOver) {
          setGamePaused(prev => !prev);
        }
        break;
    }
  }, [direction, gameStarted, gameOver, soundEnabled]);

  // Gérer les gestes tactiles (swipe)
  const handleTouchStart = (e: React.TouchEvent) => {
    // Initialiser l'audio au premier touch
    if (!soundEnabled) {
      initAudio();
    }

    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };

    if (!gameStarted && !gameOver) {
      setGameStarted(true);
      setStartTime(Date.now());
      gameOverHandledRef.current = false; // Réinitialiser le flag de protection
      moveSnakeRef.current = false; // Réinitialiser le flag de protection du mouvement
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    const minSwipeDistance = 30;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Swipe horizontal
      if (Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0 && direction !== 'LEFT') {
          setNextDirection('RIGHT');
        } else if (deltaX < 0 && direction !== 'RIGHT') {
          setNextDirection('LEFT');
        }
      }
    } else {
      // Swipe vertical
      if (Math.abs(deltaY) > minSwipeDistance) {
        if (deltaY > 0 && direction !== 'UP') {
          setNextDirection('DOWN');
        } else if (deltaY < 0 && direction !== 'DOWN') {
          setNextDirection('UP');
        }
      }
    }

    touchStartRef.current = null;
  };


  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection('RIGHT');
    setNextDirection('RIGHT');
    setGameOver(false);
    setGamePaused(false);
    setScore(0);
    setLevel(1); // Réinitialiser le niveau
    setGameStarted(true); // Démarrer directement le jeu
    setStartTime(Date.now());
    gameOverHandledRef.current = false; // Réinitialiser le flag de protection
    moveSnakeRef.current = false; // Réinitialiser le flag de protection du mouvement
    scoreUpdatingRef.current = false; // Réinitialiser la protection du score
    
    // Initialiser l'audio si nécessaire
    if (!soundEnabled) {
      initAudio();
    }
  };

  // Boucle de jeu
  useEffect(() => {
    if (gameStarted && !gameOver && !gamePaused) {
      const currentSpeed = getCurrentSpeed();
      gameLoopRef.current = setInterval(moveSnake, currentSpeed);
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [moveSnake, gameStarted, gameOver, gamePaused, getCurrentSpeed]);

  // Dessiner le jeu à chaque mise à jour
  useEffect(() => {
    draw();
  }, [draw]);

  // Animation du score
  useEffect(() => {
    if (scoreAnimation) {
      const timer = setInterval(() => {
        setScoreAnimation(prev => {
          if (!prev) return null;
          const newLife = prev.life - 0.05;
          if (newLife <= 0) return null;
          return { ...prev, life: newLife };
        });
      }, 50);

      return () => clearInterval(timer);
    }
  }, [scoreAnimation]);

  // Écouter les touches du clavier
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar 
        soundOn={soundOn}
        onSoundToggle={() => {
          setSoundOn(prev => !prev);
          if (!soundEnabled) {
            initAudio();
          }
        }}
      />

      {/* Contenu principal */}
      <main className="container mx-auto px-4 py-8 pb-40 md:pb-8 max-w-6xl">
        <div className="flex flex-col xl:flex-row gap-8">
          {/* Plateau de jeu */}
          <div className="flex-shrink-0 flex justify-center xl:justify-start">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={canvasSize.width}
                height={canvasSize.height}
                className={`border-4 border-[#E50914] rounded-lg shadow-2xl transition-all duration-300 ${
                  gamePaused ? 'opacity-50 grayscale' : ''
                }`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              />

              {/* Overlays */}
              {!gameStarted && !gameOver && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 rounded-lg">
                  <div className="text-center text-white p-6 max-w-sm">
                    <h3 className="text-xl font-bold mb-4">⌨️ Prêt à jouer ?</h3>
                    <p className="text-gray-300 mb-4">Utilisez les flèches ou WASD</p>
                    
                    {/* Guide complet */}
                    <div className="text-left space-y-2 text-sm text-gray-400">
                      <div className="flex justify-between items-center">
                        <span>Direction</span>
                        <div className="flex space-x-1">
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">↑</kbd>
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">↓</kbd>
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">←</kbd>
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">→</kbd>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Alternative</span>
                        <div className="flex space-x-1">
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">W</kbd>
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">S</kbd>
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">A</kbd>
                          <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">D</kbd>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Pause</span>
                        <kbd className="px-2 py-1 bg-gray-700 text-xs rounded">Espace</kbd>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Mobile</span>
                        <span className="text-xs">Swipe</span>
                      </div>
                    </div>
                    
                    {/* Bouton Commencer */}
                    <div className="mt-6">
                      <button
                        onClick={() => {
                          setGameStarted(true);
                          setStartTime(Date.now());
                          gameOverHandledRef.current = false; // Réinitialiser le flag de protection
                          moveSnakeRef.current = false; // Réinitialiser le flag de protection du mouvement
                          if (!soundEnabled) {
                            initAudio();
                          }
                        }}
                        className="px-8 py-3 bg-[#E50914] text-white font-semibold rounded-lg hover:bg-[#b8070f] transition-colors shadow-lg"
                      >
                        🎮 Commencer à jouer
                      </button>
                    </div>
                  </div>
                </div>
              )}


              {gameOver && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-90 rounded-lg">
                  <div className="text-center text-white p-8">
                    <h2 className="text-3xl font-bold text-[#E50914] mb-4">Game Over!</h2>
                    <div className="bg-gray-900 rounded-lg p-4 mb-6 border border-gray-800">
                      <p className="text-gray-400 text-sm">Score Final</p>
                      <p className="text-4xl font-bold text-[#E50914]">{score}</p>
                    </div>
                    <button
                      onClick={resetGame}
                      className="px-8 py-3 bg-[#E50914] text-white font-semibold rounded-lg hover:bg-[#b8070f] transition-colors"
                    >
                      🔄 Nouvelle Partie
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Boutons de contrôle sous le plateau - Desktop uniquement */}
            {gameStarted && !gameOver && (
              <div className="mt-4 hidden md:flex gap-3 justify-center">
                <button
                  onClick={() => setGamePaused(prev => !prev)}
                  className="px-4 py-2 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
                >
                  <span>{gamePaused ? '▶️' : '⏸️'}</span>
                  <span>{gamePaused ? 'Reprendre' : 'Pause'}</span>
                </button>
              </div>
            )}

          </div>

          {/* Panneau d'informations */}
          <div className="flex-1 space-y-6">
            {/* Scores */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
                <div className="text-gray-400 text-sm mb-2">Score Actuel</div>
                <div className="text-4xl font-bold text-[#E50914]">{score}</div>
                <div className="text-gray-500 text-xs mt-1">
                  +{gameSettings.pointsPerFood} normale • +{gameSettings.pointsPerFood * gameSettings.bonusMultiplier} bonus
                </div>
              </div>
              
              {user && (
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
                  <div className="text-gray-400 text-sm mb-2">Record Personnel</div>
                  <div className="text-4xl font-bold text-[#E50914]">{user.bestScore}</div>
                  <div className="text-gray-500 text-xs mt-1">Meilleur score</div>
                </div>
              )}
            </div>

            {/* Statistiques */}
            <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
              <h3 className="text-white font-bold text-lg mb-4">📊 Statistiques Live</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#E50914]">{snake.length}</div>
                  <div className="text-gray-400 text-sm">Longueur</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#E50914]">{getCurrentSpeed()}ms</div>
                  <div className="text-gray-400 text-sm">Vitesse</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#E50914]">Niveau {level}</div>
                  <div className="text-gray-400 text-sm">Progression</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#E50914]">{gameSettings.gridSize}×{gameSettings.gridSize}</div>
                  <div className="text-gray-400 text-sm">Grille</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#E50914]">{soundOn ? 'ON' : 'OFF'}</div>
                  <div className="text-gray-400 text-sm">Audio</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Boutons flèches virtuels pour mobile/tablette - En bas de l'écran */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden bg-black/90 backdrop-blur-sm border-t border-gray-800 p-4">
        <div className="flex items-center justify-between w-full max-w-xs mx-auto">
          {/* Boutons Haut/Bas à gauche */}
          <div className="flex flex-col space-y-3">
            <button
              onClick={() => {
                if (direction !== 'DOWN') setNextDirection('UP');
                if (!soundEnabled) initAudio();
              }}
              className="w-14 h-14 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg flex items-center justify-center transition-all duration-150 touch-manipulation shadow-lg"
              disabled={gameOver || gamePaused}
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
              </svg>
            </button>

            <button
              onClick={() => {
                if (direction !== 'UP') setNextDirection('DOWN');
                if (!soundEnabled) initAudio();
              }}
              className="w-14 h-14 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg flex items-center justify-center transition-all duration-150 touch-manipulation shadow-lg"
              disabled={gameOver || gamePaused}
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* Boutons Gauche/Droite à droite */}
          <div className="flex space-x-3">
            <button
              onClick={() => {
                if (direction !== 'RIGHT') setNextDirection('LEFT');
                if (!soundEnabled) initAudio();
              }}
              className="w-14 h-14 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg flex items-center justify-center transition-all duration-150 touch-manipulation shadow-lg"
              disabled={gameOver || gamePaused}
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={() => {
                if (direction !== 'LEFT') setNextDirection('RIGHT');
                if (!soundEnabled) initAudio();
              }}
              className="w-14 h-14 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg flex items-center justify-center transition-all duration-150 touch-manipulation shadow-lg"
              disabled={gameOver || gamePaused}
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

