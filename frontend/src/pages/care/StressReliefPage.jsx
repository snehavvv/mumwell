import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wind, Play, Pause, Music, Image as ImageIcon, Sparkles, Heart } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { PhotoGallery } from '../../components/PhotoGallery';

const SOUNDSCAPES = [
  { id: 'sound-1', name: 'Ocean Waves at Sunrise', duration: '15 min', emoji: '🌊' },
  { id: 'sound-2', name: 'Soft Gentle Rainfall', duration: '20 min', emoji: '🌧️' },
  { id: 'sound-3', name: 'Peaceful Harp & Piano Serenity', duration: '12 min', emoji: '🎵' },
];

export const StressReliefPage = ({ onBack }) => {
  // Breathing Timer state (4s In, 7s Hold, 8s Out)
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState('Inhale'); // 'Inhale' (4s), 'Hold' (7s), 'Exhale' (8s)
  const [countdown, setCountdown] = useState(4);

  // Audio player state
  const [playingSound, setPlayingSound] = useState(null);

  useEffect(() => {
    let timer;
    if (breathing) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev > 1) return prev - 1;

          // Transition phases
          if (phase === 'Inhale') {
            setPhase('Hold');
            return 7;
          } else if (phase === 'Hold') {
            setPhase('Exhale');
            return 8;
          } else {
            setPhase('Inhale');
            return 4;
          }
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [breathing, phase]);

  const toggleBreathing = () => {
    if (!breathing) {
      setPhase('Inhale');
      setCountdown(4);
    }
    setBreathing(!breathing);
  };

  return (
    <WellnessPageShell
      icon={Wind}
      title="Stress Relief & Relaxation Center"
      subtitle="Guided 4-7-8 breathing exercises, calming soundscapes, and serene photo gallery"
      accentColor="purple"
      onBack={onBack}
    >
      <div className="space-y-8">

        {/* Animated 4-7-8 Breathing Circle with Framer Motion */}
        <div className="glass-card rounded-3xl p-8 border-purple-100/80 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
              Guided 4-7-8 Breathing Technique
            </span>
            <h3 className="text-xl font-extrabold text-gray-900 mt-2">Deep Rhythmic Relaxation</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Inhale deeply through your nose (4s), hold gently (7s), and exhale slowly through your mouth (8s).
            </p>
          </div>

          {/* Framer Motion Animated Breathing Circle */}
          <div className="relative w-48 h-48 flex items-center justify-center my-4">
            <motion.div
              animate={{
                scale: phase === 'Inhale' ? 1.25 : phase === 'Hold' ? 1.25 : 0.85,
                opacity: phase === 'Inhale' ? 0.8 : phase === 'Hold' ? 0.6 : 0.4,
              }}
              transition={{ duration: phase === 'Inhale' ? 4 : phase === 'Hold' ? 0.5 : 8, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-400 via-rose-300 to-indigo-400 blur-md"
            />

            <div className="relative z-10 w-40 h-40 rounded-full bg-white/90 backdrop-blur-md border-4 border-purple-300 flex flex-col items-center justify-center shadow-xl">
              <span className="text-2xl font-black text-purple-900">{phase}</span>
              <span className="text-4xl font-black text-rose-600 mt-1">{countdown}s</span>
            </div>
          </div>

          <button
            onClick={toggleBreathing}
            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-rose-500 text-white font-extrabold text-xs rounded-2xl shadow-lg hover:scale-105 transition-all"
          >
            {breathing ? <><Pause className="w-4 h-4" /> Pause Exercise</> : <><Play className="w-4 h-4" /> Begin 4-7-8 Breathing</>}
          </button>
        </div>

        {/* Guided Meditation Soundscape Player */}
        <div className="glass-card rounded-3xl p-6 border-purple-100/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Music className="w-4 h-4 text-purple-600" />
              Calming Soundscapes
            </h3>
            <span className="text-xs text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full font-bold">
              Ambient Audio
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SOUNDSCAPES.map((sound) => {
              const isPlaying = playingSound === sound.id;
              return (
                <div
                  key={sound.id}
                  onClick={() => setPlayingSound(isPlaying ? null : sound.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isPlaying
                      ? 'bg-purple-50 border-purple-400 ring-2 ring-purple-300'
                      : 'bg-white border-gray-200 hover:border-purple-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{sound.emoji}</span>
                    <div>
                      <p className="text-xs font-bold text-gray-900">{sound.name}</p>
                      <p className="text-[10px] text-gray-400">{sound.duration}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Photo Gallery Component */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-purple-600" />
            <h3 className="text-base font-extrabold text-gray-900">Serenity Photo Gallery</h3>
          </div>
          <PhotoGallery />
        </div>

      </div>
    </WellnessPageShell>
  );
};
