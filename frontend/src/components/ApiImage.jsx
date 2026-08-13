/**
 * ApiImage.jsx — Real Image API Component with Caching
 * =====================================================
 * Fetches imagery from Unsplash API with:
 * - In-memory + localStorage caching with 24hr TTL
 * - Debounced API requests (50ms)
 * - Blurred shimmer placeholder while loading
 * - Graceful gradient fallback on error
 * - Framer Motion fade-in transition
 */
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon } from 'lucide-react';
import { easeOutSoft } from './motion';

// ── In-Memory Cache ──────────────────────────────────────────────────────────
const memoryCache = new Map();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// ── Debounce queue to avoid rapid API hits ───────────────────────────────────
let debounceTimer = null;
const pendingRequests = new Map();

function getCacheKey(query) {
  return `mumhealth_img_${query.toLowerCase().replace(/\s+/g, '_')}`;
}

function getFromCache(cacheKey) {
  // 1. Memory cache
  if (memoryCache.has(cacheKey)) {
    const entry = memoryCache.get(cacheKey);
    if (Date.now() - entry.timestamp < CACHE_TTL_MS) {
      return entry.url;
    }
    memoryCache.delete(cacheKey);
  }

  // 2. localStorage cache with TTL
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      const entry = JSON.parse(raw);
      if (entry.url && Date.now() - (entry.timestamp || 0) < CACHE_TTL_MS) {
        memoryCache.set(cacheKey, entry);
        return entry.url;
      }
      localStorage.removeItem(cacheKey);
    }
  } catch {
    // Corrupted cache entry
  }

  return null;
}

function setCache(cacheKey, url) {
  const entry = { url, timestamp: Date.now() };
  memoryCache.set(cacheKey, entry);
  try {
    localStorage.setItem(cacheKey, JSON.stringify(entry));
  } catch {
    // Storage full — not critical
  }
}

// ── Curated fallback images for when API is unavailable ──────────────────────
const CURATED_FALLBACKS = {
  'pregnancy': 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1000&q=80',
  'yoga': 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1000&q=80',
  'nutrition': 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1000&q=80',
  'newborn': 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1000&q=80',
  'ocean': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  'forest': 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80',
  'meditation': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80',
  'default': 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1000&q=80',
};

function getCuratedFallback(query) {
  const q = query.toLowerCase();
  for (const [key, url] of Object.entries(CURATED_FALLBACKS)) {
    if (q.includes(key)) return url;
  }
  // Keyword matching
  if (q.includes('exercise') || q.includes('stretch')) return CURATED_FALLBACKS.yoga;
  if (q.includes('food') || q.includes('berry') || q.includes('meal')) return CURATED_FALLBACKS.nutrition;
  if (q.includes('baby') || q.includes('postpartum')) return CURATED_FALLBACKS.newborn;
  if (q.includes('water') || q.includes('calm') || q.includes('sea')) return CURATED_FALLBACKS.ocean;
  if (q.includes('nature') || q.includes('tree') || q.includes('green')) return CURATED_FALLBACKS.forest;
  if (q.includes('mindful') || q.includes('breath') || q.includes('relax')) return CURATED_FALLBACKS.meditation;
  return CURATED_FALLBACKS.default;
}

export const ApiImage = ({
  query,
  alt = 'Maternal Wellness Image',
  className = '',
  fallbackGradient = 'from-rose-100 to-purple-100',
}) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const fetchImage = async () => {
      const cacheKey = getCacheKey(query);

      // Check cache first
      const cached = getFromCache(cacheKey);
      if (cached) {
        if (mountedRef.current) {
          setImageUrl(cached);
          setLoading(false);
        }
        return;
      }

      // Unsplash API with debounce
      const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
      if (accessKey) {
        try {
          // Debounce: wait 50ms before firing
          await new Promise((resolve) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(resolve, 50);
          });

          const res = await fetch(
            `https://api.unsplash.com/search/photos?page=1&per_page=1&query=${encodeURIComponent(query)}&client_id=${accessKey}`
          );

          if (res.ok) {
            const data = await res.json();
            if (data.results && data.results.length > 0) {
              const photo = data.results[0];
              const url = photo.urls.regular;
              setCache(cacheKey, url);
              if (mountedRef.current) {
                setImageUrl(url);
                setLoading(false);
              }
              return;
            }
          }
        } catch (e) {
          console.warn('[ApiImage] Unsplash fetch failed, using curated fallback:', e.message);
        }
      }

      // Curated fallback
      const fallback = getCuratedFallback(query);
      setCache(cacheKey, fallback);
      if (mountedRef.current) {
        setImageUrl(fallback);
        setLoading(false);
      }
    };

    fetchImage();

    return () => {
      mountedRef.current = false;
    };
  }, [query]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Blurred Shimmer Placeholder */}
      {loading && (
        <div className="absolute inset-0 skeleton-shimmer flex items-center justify-center">
          <ImageIcon className="w-6 h-6 text-purple-300 opacity-40 animate-pulse" />
        </div>
      )}

      {/* Fallback Soft Warm Gradient on Error */}
      {error ? (
        <div className={`w-full h-full bg-gradient-to-tr ${fallbackGradient} flex items-center justify-center p-4 text-center`}>
          <span className="text-xs font-bold text-rose-700 opacity-60">{alt}</span>
        </div>
      ) : (
        imageUrl && (
          <motion.img
            src={imageUrl}
            alt={alt}
            onLoad={() => setLoading(false)}
            onError={() => setError(true)}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: loading ? 0 : 1, scale: 1 }}
            transition={{ duration: 0.5, ease: easeOutSoft }}
            className={`w-full h-full object-cover ${loading ? 'filter blur-sm' : ''}`}
            loading="lazy"
          />
        )
      )}
    </div>
  );
};

/**
 * Fetch multiple images for gallery use.
 * Returns an array of image URLs from cache or API.
 */
export async function fetchApiImages(queries, count = 1) {
  const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
  const results = [];

  for (const query of queries) {
    const cacheKey = getCacheKey(query);
    const cached = getFromCache(cacheKey);

    if (cached) {
      results.push({ query, url: cached, photographer: 'Cached' });
      continue;
    }

    if (accessKey) {
      try {
        const res = await fetch(
          `https://api.unsplash.com/search/photos?page=1&per_page=${count}&query=${encodeURIComponent(query)}&client_id=${accessKey}`
        );
        if (res.ok) {
          const data = await res.json();
          for (const photo of (data.results || [])) {
            const url = photo.urls.regular;
            setCache(getCacheKey(query + '_' + photo.id), url);
            results.push({
              query,
              url,
              thumb: photo.urls.small,
              photographer: photo.user?.name || 'Unknown',
              alt: photo.alt_description || query,
              id: photo.id,
            });
          }
          continue;
        }
      } catch {
        // Fall through to curated
      }
    }

    results.push({
      query,
      url: getCuratedFallback(query),
      photographer: 'Curated',
      alt: query,
      id: `curated-${query.replace(/\s+/g, '-')}`,
    });
  }

  return results;
}

