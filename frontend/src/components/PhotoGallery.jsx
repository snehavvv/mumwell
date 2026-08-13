import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Image as ImageIcon, X, ExternalLink, Heart, ChevronLeft, ChevronRight, Sparkles, Filter } from 'lucide-react';
import { easeOutSoft, FadeIn } from './motion';

const CURATED_MATERNAL_GALLERY = [
  {
    id: 'photo-1',
    title: 'Gentle Skin-to-Skin Newborn Bonding',
    category: 'Newborn Care',
    url: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=600&q=80',
    photographer: 'Timothy Myers',
    tag: 'Skin-to-Skin Contact',
    description: 'First hours of newborn connection promote oxytocin release and thermoregulation.',
  },
  {
    id: 'photo-2',
    title: 'Nourishing & Calm Breastfeeding Moment',
    category: 'Breastfeeding',
    url: 'https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=600&q=80',
    photographer: 'Liana Mikah',
    tag: 'Latch & Comfort',
    description: 'Proper positioning and quiet surroundings support comfortable nursing sessions.',
  },
  {
    id: 'photo-3',
    title: 'Postpartum Gentle Stretching & Pelvic Yoga',
    category: 'Postpartum Recovery',
    url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    photographer: 'Dave Yoon',
    tag: 'Pelvic Alignment',
    description: 'Low-impact pelvic floor reconnection and mindful breathwork for 4th trimester recovery.',
  },
  {
    id: 'photo-4',
    title: 'Cozy & Serene Nursery Space',
    category: 'Nursery',
    url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80',
    photographer: 'Kari Shea',
    tag: 'Sanctuary Space',
    description: 'Calming neutral tones and soft dimmable lighting create an optimal sleeping space.',
  },
  {
    id: 'photo-5',
    title: 'Morning Mindful Meditation & Tea',
    category: 'Maternal Wellness',
    url: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=600&q=80',
    photographer: 'Brooke Lark',
    tag: 'Self-Care Ritual',
    description: 'Hydrating herbal infusion tea break for essential mental relaxation and rest.',
  },
  {
    id: 'photo-6',
    title: 'Peaceful Newborn Sleep & Swaddling',
    category: 'Newborn Care',
    url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80',
    photographer: 'Dakota Corbin',
    tag: 'Safe Sleep',
    description: 'Back-to-sleep position in a firm bassinet with breathable swaddling wrap.',
  },
  {
    id: 'photo-7',
    title: 'Nutritious Postpartum Recovery Meal Bowl',
    category: 'Maternal Wellness',
    url: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=600&q=80',
    photographer: 'Brooke Lark',
    tag: 'Iron & Micronutrients',
    description: 'Warm whole grains, iron-rich greens, and healthy fats supporting lactation energy.',
  },
  {
    id: 'photo-8',
    title: 'Partner Support & Shared Baby Bonding',
    category: 'Newborn Care',
    url: 'https://images.unsplash.com/photo-1491013516836-7db643ee858a?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1491013516836-7db643ee858a?auto=format&fit=crop&w=600&q=80',
    photographer: 'Hollie Santos',
    tag: 'Partner Care',
    description: 'Shared night duties and comforting touch build strong family connection.',
  },
];

const CATEGORIES = ['All', 'Newborn Care', 'Breastfeeding', 'Postpartum Recovery', 'Nursery', 'Maternal Wellness'];

export const PhotoGallery = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);

  const filteredPhotos = CURATED_MATERNAL_GALLERY.filter((photo) => {
    const matchesCat = selectedCategory === 'All' || photo.category === selectedCategory;
    const matchesSearch =
      search.trim() === '' ||
      photo.title.toLowerCase().includes(search.toLowerCase()) ||
      photo.tag.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleNext = useCallback(() => {
    if (activePhotoIndex !== null) {
      setActivePhotoIndex((prev) => (prev + 1) % filteredPhotos.length);
    }
  }, [activePhotoIndex, filteredPhotos.length]);

  const handlePrev = useCallback(() => {
    if (activePhotoIndex !== null) {
      setActivePhotoIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
    }
  }, [activePhotoIndex, filteredPhotos.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activePhotoIndex === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') setActivePhotoIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex, handleNext, handlePrev]);

  const activePhoto = activePhotoIndex !== null ? filteredPhotos[activePhotoIndex] : null;

  return (
    <div className="space-y-6">
      {/* Search & Category Filter Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 custom-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap border ${
                selectedCategory === cat
                  ? 'bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-200'
                  : 'bg-white/80 text-gray-600 border-gray-200 hover:border-rose-200 hover:bg-rose-50/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gallery photos..."
            className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white border border-gray-200 text-xs font-medium focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
          />
        </div>
      </div>

      {/* Masonry Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <AnimatePresence>
          {filteredPhotos.map((photo, idx) => (
            <motion.div
              layout
              key={photo.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              whileHover={{ y: -4, scale: 1.02 }}
              onClick={() => setActivePhotoIndex(idx)}
              className="group relative rounded-3xl overflow-hidden bg-gray-100 cursor-pointer shadow-sm hover:shadow-xl hover:shadow-rose-100/50 transition-all border border-gray-200/60 aspect-4/3 sm:aspect-square"
            >
              <img
                src={photo.thumb}
                alt={photo.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              />

              {/* Gradient Overlay & Details */}
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity p-4 flex flex-col justify-end">
                <span className="text-[10px] font-bold text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded-full border border-rose-800/50 inline-block w-fit mb-1">
                  {photo.tag}
                </span>
                <h4 className="text-xs font-extrabold text-white line-clamp-1 font-heading">
                  {photo.title}
                </h4>
                <p className="text-[11px] text-gray-300 line-clamp-1 mt-0.5">
                  Photo by {photo.photographer}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-gray-950/85 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setActivePhotoIndex(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col max-h-[90vh]"
            >
              {/* Lightbox Header Bar */}
              <div className="p-4 bg-gray-900/90 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-white font-heading">{activePhoto.title}</span>
                  <span className="text-[10px] text-rose-400 bg-rose-950 px-2 py-0.5 rounded-full border border-rose-800">
                    {activePhoto.category}
                  </span>
                </div>
                <button
                  onClick={() => setActivePhotoIndex(null)}
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Image Display */}
              <div className="relative flex-1 bg-black flex items-center justify-center min-h-[320px] max-h-[65vh] overflow-hidden">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.title}
                  className="max-h-full max-w-full object-contain"
                />

                {/* Left/Right Arrow Navigation */}
                <button
                  onClick={handlePrev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center backdrop-blur-md transition-colors border border-white/20"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <button
                  onClick={handleNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center backdrop-blur-md transition-colors border border-white/20"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Lightbox Footer & Caption */}
              <div className="p-4 bg-gray-900 text-gray-300 text-xs space-y-1.5 border-t border-gray-800">
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span>Photo by {activePhoto.photographer} • Unsplash</span>
                  <span>{activePhotoIndex + 1} of {filteredPhotos.length}</span>
                </div>
                <p className="text-gray-300 text-xs leading-relaxed">
                  {activePhoto.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
