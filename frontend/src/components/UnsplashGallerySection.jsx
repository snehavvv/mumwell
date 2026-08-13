/**
 * UnsplashGallerySection.jsx
 * ==========================
 * Compact, perfectly aligned photo gallery card system:
 * - 4-column structured grid with uniform 4:3 cards
 * - Elegant luxury gradient placeholders when loading
 * - Dark hover overlay + like & expand buttons
 * - Lightbox modal with thumbnail bar
 */
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Camera, X, ChevronLeft, ChevronRight, Maximize2, Search, Sparkles, ChevronDown } from 'lucide-react';

const CURATED_GALLERY = [
  {
    id: 'c1', title: 'Skin-to-Skin Bond',
    category: 'Newborn',
    url:   'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=600&q=80',
    photographer: 'Timothy Myers',
    gradient: 'from-[#e5c49a]/30 via-[#c9a07a]/20 to-[#8b7355]/30',
    description: 'First hours of newborn connection promote oxytocin and thermoregulation.',
  },
  {
    id: 'c2', title: 'Prenatal Yoga',
    category: 'Wellness',
    url:   'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    photographer: 'Dave Yoon',
    gradient: 'from-[#8a9e88]/30 via-[#5a7558]/20 to-[#3d2b1f]/30',
    description: 'Gentle pelvic floor reconnection and mindful breathwork for recovery.',
  },
  {
    id: 'c3', title: 'Nourishing Bowl',
    category: 'Nutrition',
    url:   'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=600&q=80',
    photographer: 'Brooke Lark',
    gradient: 'from-[#d4a5a5]/30 via-[#c4715a]/20 to-[#4a3728]/30',
    description: 'Iron-rich greens, whole grains and healthy fats for lactation energy.',
  },
  {
    id: 'c4', title: 'Serene Nursery',
    category: 'Nursery',
    url:   'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80',
    photographer: 'Kari Shea',
    gradient: 'from-[#e8ddd0]/40 via-[#c4b5a5]/30 to-[#8b7355]/30',
    description: 'Calming neutral tones and soft dimmable lighting create optimal sleep space.',
  },
  {
    id: 'c5', title: 'Morning Mindfulness',
    category: 'Wellness',
    url:   'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=600&q=80',
    photographer: 'Dingzeyu Li',
    gradient: 'from-[#b5aed4]/30 via-[#8b5a9e]/20 to-[#2b2140]/30',
    description: 'Hydrating herbal infusion for essential mental relaxation and rest.',
  },
  {
    id: 'c6', title: 'Breastfeeding Moment',
    category: 'Newborn',
    url:   'https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=600&q=80',
    photographer: 'Liana Mikah',
    gradient: 'from-[#f4b8c0]/30 via-[#c9927a]/20 to-[#3d2b1f]/30',
    description: 'Proper positioning and quiet surroundings support comfortable nursing.',
  },
  {
    id: 'c7', title: 'Partner Support',
    category: 'Family',
    url:   'https://images.unsplash.com/photo-1491013516836-7db643ee858a?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1491013516836-7db643ee858a?auto=format&fit=crop&w=600&q=80',
    photographer: 'Hollie Santos',
    gradient: 'from-[#c9a07a]/30 via-[#8b7355]/20 to-[#2c2825]/30',
    description: 'Shared duties and comforting touch build strong family connection.',
  },
  {
    id: 'c8', title: 'Ocean Serenity',
    category: 'Wellness',
    url:   'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    photographer: 'Sean Oulashin',
    gradient: 'from-[#7b8fa1]/30 via-[#2e7a8a]/20 to-[#1a1614]/30',
    description: 'Ocean breathing — inhale 4 counts, hold 4, exhale 6 for deep calm.',
  },
  {
    id: 'c9', title: 'Forest Bathing',
    category: 'Wellness',
    url:   'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80',
    photographer: 'Sebastian Unrau',
    gradient: 'from-[#8a9e88]/30 via-[#5a7558]/20 to-[#1a3020]/30',
    description: '20 minutes in nature reduces cortisol by up to 21%.',
  },
  {
    id: 'c10', title: 'Herbal Sitz Bath',
    category: 'Recovery',
    url:   'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
    photographer: 'Hanna Balan',
    gradient: 'from-[#d4a5a5]/30 via-[#c9927a]/20 to-[#3d2b1f]/30',
    description: 'Calendula and lavender ease postpartum perineal healing.',
  },
  {
    id: 'c11', title: 'Golden Hour Baby',
    category: 'Newborn',
    url:   'https://images.unsplash.com/photo-1560780552-ba54683cb263?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1560780552-ba54683cb263?auto=format&fit=crop&w=600&q=80',
    photographer: 'Heike Mintel',
    gradient: 'from-[#e5c49a]/30 via-[#c9a07a]/20 to-[#8b6030]/30',
    description: 'Golden hour sunlight supports newborn vitamin D synthesis naturally.',
  },
  {
    id: 'c12', title: 'Meditation Garden',
    category: 'Wellness',
    url:   'https://images.unsplash.com/photo-1490750967868-88df5691cc45?auto=format&fit=crop&w=900&q=80',
    thumb: 'https://images.unsplash.com/photo-1490750967868-88df5691cc45?auto=format&fit=crop&w=600&q=80',
    photographer: 'Catalin Pop',
    gradient: 'from-[#8a9e88]/30 via-[#b5aed4]/20 to-[#2c2825]/30',
    description: 'Creating a personal quiet space supports maternal mental wellbeing.',
  },
];

const CATEGORIES = ['All', 'Newborn', 'Wellness', 'Nutrition', 'Nursery', 'Family', 'Recovery'];
const CACHE_KEY = 'mumhealth_gallery_v5';
const CACHE_TTL = 6 * 60 * 60 * 1000;

async function fetchUnsplashPhotos() {
  const key = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
  if (!key) return null;
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { photos, ts } = JSON.parse(cached);
      if (Date.now() - ts < CACHE_TTL) return photos;
    }
  } catch { /* ignore */ }
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=maternal+wellness+pregnancy+mother+baby&per_page=12&client_id=${key}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const photos = (data.results || []).map((p, i) => ({
      id: p.id,
      title: p.alt_description || 'Maternal Wellness',
      category: CURATED_GALLERY[i % CURATED_GALLERY.length]?.category || 'Wellness',
      url: p.urls.regular,
      thumb: p.urls.small,
      photographer: p.user?.name || 'Unsplash',
      gradient: CURATED_GALLERY[i % CURATED_GALLERY.length]?.gradient || 'from-sand to-taupe',
      description: p.description || 'Maternal wellness imagery.',
    }));
    if (photos.length) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ photos, ts: Date.now() })); } catch { /**/ }
      return photos;
    }
  } catch { /**/ }
  return null;
}

export const UnsplashGallerySection = () => {
  const [photos, setPhotos] = useState(CURATED_GALLERY);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [likedPhotos, setLikedPhotos] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!import.meta.env.VITE_UNSPLASH_ACCESS_KEY) return;
      setIsLoading(true);
      const data = await fetchUnsplashPhotos();
      if (data) setPhotos(data);
      setIsLoading(false);
    };
    load();
  }, []);

  const filtered = photos.filter((p) => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory;
    const matchSearch = !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const visiblePhotos = showAll ? filtered : filtered.slice(0, 8);

  const handleNext = useCallback(() => {
    setLightboxIdx((i) => ((i ?? 0) + 1) % filtered.length);
  }, [filtered.length]);

  const handlePrev = useCallback(() => {
    setLightboxIdx((i) => ((i ?? 0) - 1 + filtered.length) % filtered.length);
  }, [filtered.length]);

  useEffect(() => {
    const fn = (e) => {
      if (lightboxIdx === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') setLightboxIdx(null);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [lightboxIdx, handleNext, handlePrev]);

  const toggleLike = (id, e) => {
    e?.stopPropagation();
    setLikedPhotos((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="space-y-6">

      {/* ── Filter Bar ── */}
      <div className="px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--taupe)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gallery photos…"
              className="input-premium pl-9 pr-8 py-2 text-xs"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--taupe)' }}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {import.meta.env.VITE_UNSPLASH_ACCESS_KEY && (
            <span className="text-[10px] font-semibold flex items-center gap-1" style={{ color: 'var(--gold-dark)' }}>
              <Sparkles className="w-2.5 h-2.5" /> Live Unsplash API Connected
            </span>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setShowAll(false); }}
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Compact 4-Column Aligned Cards Grid ── */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-6"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="skeleton-shimmer rounded-2xl h-48 w-full"
              />
            ))}
          </motion.div>
        ) : filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center py-12 gap-3"
          >
            <div className="skeleton-pulse w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'var(--sand)' }}>
              <Camera className="w-5 h-5" style={{ color: 'var(--taupe)' }} />
            </div>
            <p className="text-xs font-medium" style={{ color: 'var(--mocha)' }}>No photos found matching your criteria</p>
            <button
              onClick={() => { setSearch(''); setActiveCategory('All'); }}
              className="btn btn-outline text-xs px-4 py-2"
            >
              Reset Filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`${activeCategory}-${search}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-6"
          >
            {visiblePhotos.map((photo, idx) => (
              <motion.div
                key={photo.id}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setLightboxIdx(idx)}
                className="group relative rounded-2xl overflow-hidden cursor-pointer shadow-md border transition-all flex flex-col"
                style={{
                  background: 'var(--warm-white)',
                  borderColor: 'rgba(196,181,165,0.35)',
                }}
              >
                {/* Image Container */}
                <div
                  className={`relative w-full h-44 overflow-hidden bg-gradient-to-br ${photo.gradient}`}
                >
                  <img
                    src={photo.thumb}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                    onError={(e) => {
                      // Fallback gradient placeholder if network blocks image domain
                      e.currentTarget.style.display = 'none';
                    }}
                  />

                  {/* Dark hover gradient overlay */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 z-10"
                    style={{ background: 'linear-gradient(transparent 30%, rgba(26,22,20,0.85) 100%)' }}
                  >
                    <div className="text-xs font-medium text-white" style={{ fontFamily: 'var(--font-display)' }}>
                      {photo.title}
                    </div>
                    <div className="text-[10px] text-amber-200">{photo.photographer}</div>
                  </div>

                  {/* Top Action Buttons */}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                    <button
                      className="gallery-action-btn w-7 h-7 shadow-md"
                      onClick={(e) => toggleLike(photo.id, e)}
                      title="Like"
                    >
                      <Heart
                        className="w-3.5 h-3.5"
                        style={{
                          fill: likedPhotos.has(photo.id) ? 'var(--terracotta)' : 'none',
                          color: likedPhotos.has(photo.id) ? 'var(--terracotta)' : 'var(--espresso)',
                        }}
                      />
                    </button>
                    <button
                      className="gallery-action-btn w-7 h-7 shadow-md"
                      onClick={(e) => { e.stopPropagation(); setLightboxIdx(idx); }}
                      title="Expand"
                    >
                      <Maximize2 className="w-3 h-3" style={{ color: 'var(--espresso)' }} />
                    </button>
                  </div>
                </div>

                {/* Card Title Footer (Always Visible below photo) */}
                <div className="p-3 bg-white/90 flex items-center justify-between gap-2" style={{ borderTop: '1px solid var(--sand)' }}>
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold truncate" style={{ color: 'var(--espresso)', fontFamily: 'var(--font-heading)' }}>
                      {photo.title}
                    </h4>
                    <p className="text-[10px] truncate" style={{ color: 'var(--taupe)' }}>
                      {photo.category}
                    </p>
                  </div>
                  <button
                    onClick={(e) => toggleLike(photo.id, e)}
                    className="p-1 rounded-full hover:bg-rose-50 transition-colors flex-shrink-0"
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      style={{
                        fill: likedPhotos.has(photo.id) ? 'var(--terracotta)' : 'none',
                        color: likedPhotos.has(photo.id) ? 'var(--terracotta)' : 'var(--taupe)',
                      }}
                    />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Expand Grid Toggle Button ── */}
      {filtered.length > 8 && (
        <div className="text-center pt-2 px-6">
          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowAll(!showAll)}
            className="btn btn-outline text-xs px-6 py-2.5 inline-flex items-center gap-2"
          >
            {showAll ? 'Show Less Photos' : `View All Photos (${filtered.length})`}
            <ChevronDown className="w-4 h-4 transition-transform duration-300" style={{ transform: showAll ? 'rotate(180deg)' : 'none' }} />
          </motion.button>
        </div>
      )}

      {/* ── Lightbox Modal ── */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="lightbox"
          >
            <div className="lightbox-backdrop" onClick={() => setLightboxIdx(null)} />

            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="lightbox-content max-w-4xl"
              style={{ background: 'var(--midnight)', border: '1px solid rgba(201,160,122,0.20)' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close */}
              <button className="lightbox-close" onClick={() => setLightboxIdx(null)}>
                <X className="w-4 h-4" />
              </button>

              {/* Image */}
              <div className="relative overflow-hidden flex items-center justify-center" style={{ background: 'var(--charcoal)', minHeight: 320 }}>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activePhoto.id}
                    src={activePhoto.url}
                    alt={activePhoto.title}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-auto max-h-[65vh] object-contain mx-auto"
                  />
                </AnimatePresence>

                {/* Navigation */}
                <button
                  onClick={handlePrev}
                  className="absolute left-4 top-1/2 -translate-y-1/2 gallery-action-btn w-10 h-10 shadow-lg"
                  style={{ background: 'rgba(253,250,246,0.90)' }}
                >
                  <ChevronLeft className="w-5 h-5" style={{ color: 'var(--espresso)' }} />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 gallery-action-btn w-10 h-10 shadow-lg"
                  style={{ background: 'rgba(253,250,246,0.90)' }}
                >
                  <ChevronRight className="w-5 h-5" style={{ color: 'var(--espresso)' }} />
                </button>
              </div>

              {/* Info Footer */}
              <div className="px-6 py-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--warm-white)', fontFamily: 'var(--font-display)' }}>
                    {activePhoto.title}
                  </h3>
                  <p className="text-xs leading-relaxed mb-2" style={{ color: 'rgba(253,250,246,0.65)' }}>
                    {activePhoto.description}
                  </p>
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'rgba(253,250,246,0.45)' }}>
                    <Camera className="w-3 h-3 text-amber-300" />
                    <span>{activePhoto.photographer}</span>
                    <span>·</span>
                    <span>{activePhoto.category}</span>
                    <span>·</span>
                    <span>{(lightboxIdx ?? 0) + 1}/{filtered.length}</span>
                  </div>
                </div>
                <button
                  onClick={(e) => toggleLike(activePhoto.id, e)}
                  className="btn btn-outline text-xs flex-shrink-0 px-4 py-2"
                  style={likedPhotos.has(activePhoto.id) ? { background: 'var(--terracotta)', color: 'white', borderColor: 'var(--terracotta)' } : { color: 'var(--cream)', borderColor: 'rgba(253,250,246,0.30)' }}
                >
                  <Heart className="w-3.5 h-3.5" />
                  {likedPhotos.has(activePhoto.id) ? 'Saved' : 'Save'}
                </button>
              </div>

              {/* Thumbnail Strip */}
              <div className="flex gap-2 px-6 pb-4 overflow-x-auto">
                {filtered.map((p, i) => (
                  <button
                    key={p.id}
                    onClick={() => setLightboxIdx(i)}
                    className="flex-shrink-0 w-12 h-10 rounded-xl overflow-hidden transition-all"
                    style={{
                      border: i === lightboxIdx ? '2px solid var(--gold)' : '2px solid transparent',
                      opacity: i === lightboxIdx ? 1 : 0.40,
                    }}
                  >
                    <img src={p.thumb} alt={p.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
