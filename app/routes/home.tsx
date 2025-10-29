import { Link } from 'react-router';
import type { Route } from "./+types/home";
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { motion, useScroll, useTransform, useInView, useMotionValue, useSpring } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Snake Game - Accueil" },
    { name: "description", content: "Jeu de serpent moderne et responsive" },
  ];
}

// Composant Compteur Animé
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isInView, target]);

  return <div ref={ref}>{count.toLocaleString()}{suffix}</div>;
}

// Composant Particule Flottante
function FloatingParticle({ delay = 0 }: { delay?: number }) {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    // Définir la position uniquement côté client
    if (typeof window !== 'undefined') {
      setPosition(Math.random() * window.innerWidth);
    }
  }, []);

  return (
    <motion.div
      className="absolute w-2 h-2 bg-[#E50914] rounded-full opacity-20"
      initial={{ y: "100vh", x: position, opacity: 0 }}
      animate={{
        y: [null, -100],
        opacity: [0, 0.3, 0],
        scale: [0, 1.5, 0],
      }}
      transition={{
        duration: 8 + Math.random() * 4,
        delay: delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

export default function Home() {
  const { user } = useAuth();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Particules flottantes */}
        {[...Array(15)].map((_, i) => (
          <FloatingParticle key={i} delay={i * 0.3} />
        ))}
        
        {/* Background animé avec parallax */}
        <motion.div 
          style={{ y, opacity }}
          className="absolute inset-0 bg-gradient-to-b from-black via-red-950/10 to-black"
        />
        <motion.div 
          style={{ y, opacity }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,9,20,0.1)_0%,transparent_70%)]"
        />
        
        {/* Contenu Hero */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-5xl mx-auto text-center space-y-6 sm:space-y-8"
          >
            {/* Badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-900/30 to-red-950/30 
                          border border-[#E50914]/30 rounded-full text-sm text-red-300"
            >
              <span className="w-2 h-2 bg-[#E50914] rounded-full animate-pulse"></span>
              Nouveau - Système de classement en temps réel
            </motion.div>

            {/* Titre principal */}
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight"
            >
              Le Jeu de <br className="sm:hidden" />
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1 }}
                className="text-transparent bg-clip-text bg-gradient-to-r from-[#E50914] via-red-500 to-[#E50914] 
                           animate-text-glow"
              >
                Serpent
              </motion.span>
              <br />
              Réinventé
            </motion.h1>

            {/* Sous-titre */}
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto px-4"
            >
              Expérience de jeu immersive avec des contrôles intuitifs, 
              un design moderne et un système de compétition mondiale
            </motion.p>

            {/* Boutons CTA */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4 px-4"
            >
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/game'}
                  className="group relative w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#E50914] to-red-700 
                           text-white text-base sm:text-lg font-bold rounded-xl overflow-hidden
                           transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-[#E50914]/50
                           border border-red-600"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {user.role === 'admin' ? '👑 Administration' : '🎮 Jouer Maintenant'}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-800 opacity-0 
                                group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                    className="group relative w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#E50914] to-red-700 
                             text-white text-base sm:text-lg font-bold rounded-xl overflow-hidden
                             transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-[#E50914]/50
                             border border-red-600"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      🎮 Commencer Gratuitement
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-800 opacity-0 
                                  group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
                <Link
                  to="/leaderboard"
                    className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-gray-800 to-gray-900 
                             text-white text-base sm:text-lg font-semibold rounded-xl
                             border border-gray-700 hover:border-[#E50914]/50
                             transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-900/20"
                >
                    🏆 Voir le Classement
                </Link>
              </>
            )}
            </motion.div>

            {/* Statistiques avec compteurs animés */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-8 pt-8 sm:pt-12 max-w-3xl mx-auto"
            >
              <motion.div 
                whileHover={{ scale: 1.05, borderColor: "rgba(229, 9, 20, 0.5)" }}
                className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-xl p-3 sm:p-6 
                            transition-all duration-300"
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#E50914] mb-1 sm:mb-2">
                  <AnimatedCounter target={10} suffix="K+" />
                </div>
                <div className="text-xs sm:text-sm text-gray-400">Joueurs Actifs</div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05, borderColor: "rgba(229, 9, 20, 0.5)" }}
                className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-xl p-3 sm:p-6 
                            transition-all duration-300"
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#E50914] mb-1 sm:mb-2">
                  <AnimatedCounter target={50} suffix="K+" />
                </div>
                <div className="text-xs sm:text-sm text-gray-400">Parties Jouées</div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05, borderColor: "rgba(229, 9, 20, 0.5)" }}
                className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-xl p-3 sm:p-6 
                            transition-all duration-300"
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#E50914] mb-1 sm:mb-2">
                  <AnimatedCounter target={100} suffix="%" />
                </div>
                <div className="text-xs sm:text-sm text-gray-400">Gratuit</div>
              </motion.div>
            </motion.div>
          </motion.div>
          </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
          <svg className="w-6 h-6 text-[#E50914]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-b from-black to-gray-950">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-10 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
              Pourquoi <span className="text-[#E50914]">Jouer</span> ?
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-400 max-w-2xl mx-auto px-4">
              Une expérience de jeu optimale sur tous vos appareils
            </p>
          </motion.div>

          {/* Grid responsive avec stagger effect */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.2
                }
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8"
          >
            {/* Feature 1 */}
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 50 },
                visible: { opacity: 1, y: 0 }
              }}
              whileHover={{ scale: 1.05, rotate: 1 }}
              transition={{ duration: 0.3 }}
              className="group relative bg-gradient-to-br from-gray-900 to-black border border-gray-800 
                          rounded-2xl p-6 sm:p-8 hover:border-[#E50914]/50 transition-all duration-300 
                          hover:shadow-xl hover:shadow-[#E50914]/10"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#E50914]/5 rounded-full blur-3xl 
                            group-hover:bg-[#E50914]/10 transition-all duration-300"></div>
              <div className="relative">
                <div className="text-5xl sm:text-6xl mb-4 sm:mb-6">🎮</div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-white">Contrôles Intuitifs</h3>
                <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                  Jouez avec les flèches du clavier, WASD ou swipe sur tactile. 
                  Une prise en main instantanée pour tous les niveaux.
                </p>
              </div>
            </motion.div>

            {/* Feature 2 */}
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 50 },
                visible: { opacity: 1, y: 0 }
              }}
              whileHover={{ scale: 1.05, rotate: -1 }}
              transition={{ duration: 0.3 }}
              className="group relative bg-gradient-to-br from-gray-900 to-black border border-gray-800 
                          rounded-2xl p-6 sm:p-8 hover:border-[#E50914]/50 transition-all duration-300 
                          hover:shadow-xl hover:shadow-[#E50914]/10"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#E50914]/5 rounded-full blur-3xl 
                            group-hover:bg-[#E50914]/10 transition-all duration-300"></div>
              <div className="relative">
                <div className="text-5xl sm:text-6xl mb-4 sm:mb-6">🏆</div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-white">Classement Mondial</h3>
                <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                  Affrontez des milliers de joueurs, grimpez dans le classement 
                  et devenez le champion ultime du serpent.
                </p>
              </div>
            </motion.div>

            {/* Feature 3 */}
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 50 },
                visible: { opacity: 1, y: 0 }
              }}
              whileHover={{ scale: 1.05, rotate: 1 }}
              transition={{ duration: 0.3 }}
              className="group relative bg-gradient-to-br from-gray-900 to-black border border-gray-800 
                          rounded-2xl p-6 sm:p-8 hover:border-[#E50914]/50 transition-all duration-300 
                          hover:shadow-xl hover:shadow-[#E50914]/10 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#E50914]/5 rounded-full blur-3xl 
                            group-hover:bg-[#E50914]/10 transition-all duration-300"></div>
              <div className="relative">
                <div className="text-5xl sm:text-6xl mb-4 sm:mb-6">📱</div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-white">100% Responsive</h3>
                <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                  Design optimisé pour desktop, tablette et mobile. 
                  Jouez n'importe où, n'importe quand, sur n'importe quel appareil.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How to Play Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-black">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="text-center mb-10 sm:mb-16"
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
                Comment <span className="text-[#E50914]">Jouer</span> ?
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-400 px-4">
                Apprenez les bases en quelques secondes
              </p>
            </motion.div>

            {/* Grid responsive avec animation */}
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.3
                  }
                }
              }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8"
            >
              {/* Objectif */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -50 },
                  visible: { opacity: 1, x: 0 }
                }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="relative bg-gradient-to-br from-red-950/20 to-black border border-red-900/30 
                            rounded-2xl p-6 sm:p-8 overflow-hidden group hover:border-[#E50914]/50 transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E50914]/5 to-transparent 
                              animate-shimmer"></div>
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4 sm:mb-6">
                    <div className="text-3xl sm:text-4xl">🎯</div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">Objectif du Jeu</h3>
                  </div>
                  <ul className="space-y-3 sm:space-y-4">
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span>Dirigez le serpent pour manger la nourriture qui apparaît</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span>Le serpent grandit à chaque aliment consommé</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span>Évitez les murs et votre propre queue pour survivre</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span>Accumulez un maximum de points et battez votre record</span>
                    </li>
                  </ul>
                </div>
              </motion.div>

              {/* Contrôles */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: 50 },
                  visible: { opacity: 1, x: 0 }
                }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="relative bg-gradient-to-br from-red-950/20 to-black border border-red-900/30 
                            rounded-2xl p-6 sm:p-8 overflow-hidden group hover:border-[#E50914]/50 transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E50914]/5 to-transparent 
                              animate-shimmer"></div>
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4 sm:mb-6">
                    <div className="text-3xl sm:text-4xl">🎮</div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">Contrôles</h3>
                  </div>
                  <ul className="space-y-3 sm:space-y-4">
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span><strong className="text-white">Clavier:</strong> Flèches directionnelles ou WASD</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span><strong className="text-white">Mobile:</strong> Swipe dans la direction souhaitée</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span><strong className="text-white">Pause:</strong> Appuyez sur Espace</span>
                    </li>
                    <li className="flex items-start gap-3 text-sm sm:text-base text-gray-300">
                      <span className="text-[#E50914] font-bold flex-shrink-0">▸</span>
                      <span><strong className="text-white">Rejouer:</strong> Cliquez sur "Rejouer" après Game Over</span>
                    </li>
                  </ul>
                </div>
              </motion.div>
            </motion.div>

            {/* CTA Final avec animation */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-10 sm:mt-12 text-center"
            >
              <Link
                to={user ? '/game' : '/register'}
                className="inline-flex items-center gap-3 px-8 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-[#E50914] to-red-700 
                         text-white text-base sm:text-lg font-bold rounded-xl
                         transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-[#E50914]/50
                         border border-red-600"
              >
                <span>🚀</span>
                <span>{user ? 'Jouer Maintenant' : 'Créer un Compte Gratuit'}</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-gray-800 py-8 sm:py-12 bg-gradient-to-b from-black to-gray-950">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Colonne 1 */}
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Snake Game</h3>
              <p className="text-sm text-gray-400">
                Le jeu de serpent classique revisité avec une touche moderne.
              </p>
            </div>

            {/* Colonne 2 */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Liens Rapides</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/game" className="hover:text-[#E50914] transition-colors">Jouer</Link></li>
                <li><Link to="/leaderboard" className="hover:text-[#E50914] transition-colors">Classement</Link></li>
                <li><Link to="/profile" className="hover:text-[#E50914] transition-colors">Profil</Link></li>
              </ul>
            </div>

            {/* Colonne 3 */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Compte</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {user ? (
                  <>
                    <li><Link to="/profile" className="hover:text-[#E50914] transition-colors">Mon Profil</Link></li>
                    <li><span className="text-gray-600">Connecté</span></li>
                  </>
                ) : (
                  <>
                    <li><Link to="/login" className="hover:text-[#E50914] transition-colors">Connexion</Link></li>
                    <li><Link to="/register" className="hover:text-[#E50914] transition-colors">Inscription</Link></li>
                  </>
                )}
              </ul>
            </div>

            {/* Colonne 4 */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Communauté</h4>
              <p className="text-sm text-gray-400 mb-3">
                Rejoignez des milliers de joueurs
              </p>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-[#E50914]/20 border border-gray-700 
                              hover:border-[#E50914]/50 flex items-center justify-center transition-all duration-300 cursor-pointer">
                  <span className="text-xl">🎮</span>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-[#E50914]/20 border border-gray-700 
                              hover:border-[#E50914]/50 flex items-center justify-center transition-all duration-300 cursor-pointer">
                  <span className="text-xl">🏆</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center space-y-4">
            <p className="text-sm text-gray-400">
              © 2025 Snake Game - Tous droits réservés
            </p>
            
            {/* Developer Credit Card */}
            <div className="flex justify-center">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05, rotate: 1 }}
                transition={{ duration: 0.3 }}
                className="group inline-flex items-center gap-4 px-6 py-4 bg-gradient-to-r from-gray-900 to-black 
                            border border-gray-800 rounded-2xl hover:border-[#E50914]/50 
                            transition-all duration-300 hover:shadow-xl hover:shadow-[#E50914]/10"
              >
                {/* Avatar avec initiales */}
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E50914] to-red-700 
                                flex items-center justify-center font-bold text-white text-lg
                                shadow-lg shadow-[#E50914]/30 group-hover:shadow-[#E50914]/50 
                                transition-all duration-300 group-hover:scale-110">
                    SH
                  </div>
                  {/* Badge "Dev" */}
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-black border-2 border-[#E50914] 
                                rounded-full flex items-center justify-center">
                    <span className="text-[10px]">💻</span>
                  </div>
                </div>
                
                {/* Info */}
                <div className="text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-white group-hover:text-[#E50914] transition-colors">
                      Soufiane HAJJI
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-[#E50914]/20 text-[#E50914] rounded-full font-semibold">
                      Developer
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Développé avec</span>
                    <span className="text-[#E50914] animate-pulse">❤️</span>
                    <span>& passion</span>
                  </div>
              </div>

                {/* Social Icons */}
                <div className="hidden sm:flex items-center gap-2 ml-2 pl-4 border-l border-gray-700">
                  <a 
                    href="https://github.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-[#E50914]/20 border border-gray-700 
                             hover:border-[#E50914]/50 flex items-center justify-center transition-all duration-300 
                             hover:scale-110"
                    aria-label="GitHub"
                  >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                  </a>
                  <a 
                    href="https://linkedin.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-[#E50914]/20 border border-gray-700 
                             hover:border-[#E50914]/50 flex items-center justify-center transition-all duration-300 
                             hover:scale-110"
                    aria-label="LinkedIn"
                  >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </a>
                  <a 
                    href="https://portfolio.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-[#E50914]/20 border border-gray-700 
                             hover:border-[#E50914]/50 flex items-center justify-center transition-all duration-300 
                             hover:scale-110"
                    aria-label="Portfolio"
                  >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                  </a>
              </div>
              </motion.div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
