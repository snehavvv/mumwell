/**
 * SkeletonLoader.jsx — Animated Skeleton Loading States
 * ======================================================
 * Shimmer-animated placeholders that match the shape of real content.
 * Each variant dissolves gracefully into loaded content via SkeletonTransition.
 */
import React from 'react';

// ── Basic Text Line Skeleton ─────────────────────────────────────────────────
export const SkeletonText = ({ className = 'h-4 w-3/4' }) => (
  <div className={`skeleton-shimmer rounded-lg ${className}`} />
);

// ── Full Card Skeleton ───────────────────────────────────────────────────────
export const SkeletonCard = ({ className = 'h-40' }) => (
  <div className={`glass-card rounded-3xl p-6 border-purple-100/60 space-y-3 ${className}`}>
    <div className="skeleton-shimmer h-5 w-1/3 rounded-lg" />
    <div className="skeleton-shimmer h-4 w-5/6 rounded-lg" />
    <div className="skeleton-shimmer h-4 w-2/3 rounded-lg" />
  </div>
);

// ── Row/List Item Skeleton ───────────────────────────────────────────────────
export const SkeletonRow = () => (
  <div className="glass-card rounded-2xl p-4 border-gray-100 flex items-center justify-between">
    <div className="flex items-center gap-3 w-full">
      <div className="skeleton-shimmer w-10 h-10 rounded-2xl flex-shrink-0" />
      <div className="space-y-1.5 w-full">
        <div className="skeleton-shimmer h-4 w-1/3 rounded-md" />
        <div className="skeleton-shimmer h-3 w-1/2 rounded-md" />
      </div>
    </div>
  </div>
);

// ── Progress Bar Skeleton ────────────────────────────────────────────────────
export const SkeletonProgressBar = ({ className = '' }) => (
  <div className={`space-y-2 ${className}`}>
    <div className="flex justify-between">
      <div className="skeleton-shimmer h-3 w-20 rounded-md" />
      <div className="skeleton-shimmer h-3 w-10 rounded-md" />
    </div>
    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
      <div className="skeleton-shimmer h-full w-2/3 rounded-full" />
    </div>
  </div>
);

// ── Wellness Widget Card Skeleton ────────────────────────────────────────────
export const SkeletonWellnessCard = () => (
  <div className="glass-card rounded-3xl p-5 space-y-3">
    <div className="flex items-center justify-between">
      <div className="skeleton-shimmer w-10 h-10 rounded-2xl" />
      <div className="skeleton-shimmer h-6 w-24 rounded-xl" />
    </div>
    <div className="skeleton-shimmer h-3 w-24 rounded-md" />
    <div className="skeleton-shimmer h-7 w-16 rounded-md" />
    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden mt-2">
      <div className="skeleton-shimmer h-full w-1/2 rounded-full" />
    </div>
    <div className="skeleton-shimmer h-3 w-40 rounded-md" />
  </div>
);

// ── Image Skeleton ───────────────────────────────────────────────────────────
export const SkeletonImage = ({ className = 'h-48 w-full' }) => (
  <div className={`skeleton-shimmer rounded-3xl flex items-center justify-center ${className}`}>
    <svg className="w-8 h-8 text-rose-200 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
  </div>
);

// ── Pregnancy Journey Hero Skeleton ──────────────────────────────────────────
export const SkeletonJourneyHero = () => (
  <div className="rounded-3xl bg-gradient-to-br from-rose-200/60 via-rose-300/40 to-purple-200/50 p-6 sm:p-8 space-y-4">
    <div className="flex gap-2">
      <div className="skeleton-shimmer h-6 w-28 rounded-full" />
      <div className="skeleton-shimmer h-6 w-24 rounded-full" />
    </div>
    <div className="skeleton-shimmer h-8 w-2/3 rounded-lg" />
    <div className="skeleton-shimmer h-4 w-5/6 rounded-lg" />
    <div className="grid grid-cols-3 gap-3 pt-2">
      <div className="skeleton-shimmer h-16 rounded-2xl" />
      <div className="skeleton-shimmer h-16 rounded-2xl" />
      <div className="skeleton-shimmer h-16 rounded-2xl" />
    </div>
    <SkeletonProgressBar />
  </div>
);

// ── Timeline Week Badges Skeleton ────────────────────────────────────────────
export const SkeletonTimeline = () => (
  <div className="glass-card rounded-2xl p-4 space-y-3">
    <div className="skeleton-shimmer h-4 w-48 rounded-md" />
    <div className="flex gap-2 overflow-hidden">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="skeleton-shimmer w-12 h-14 rounded-2xl flex-shrink-0" />
      ))}
    </div>
  </div>
);

// ── Appointment Card Skeleton ────────────────────────────────────────────────
export const SkeletonAppointmentCard = () => (
  <div className="glass-card rounded-3xl p-6 space-y-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="skeleton-shimmer w-9 h-9 rounded-xl" />
        <div className="space-y-1">
          <div className="skeleton-shimmer h-4 w-36 rounded-md" />
          <div className="skeleton-shimmer h-3 w-48 rounded-md" />
        </div>
      </div>
      <div className="skeleton-shimmer h-7 w-20 rounded-full" />
    </div>
    <div className="skeleton-shimmer h-20 w-full rounded-2xl" />
  </div>
);

// ── Checklist Skeleton ───────────────────────────────────────────────────────
export const SkeletonChecklist = () => (
  <div className="glass-card rounded-3xl p-6 space-y-3">
    <div className="skeleton-shimmer h-5 w-32 rounded-md" />
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex items-center gap-3">
        <div className="skeleton-shimmer w-5 h-5 rounded flex-shrink-0" />
        <div className="skeleton-shimmer h-4 rounded-md" style={{ width: `${60 + i * 8}%` }} />
      </div>
    ))}
  </div>
);

// ── Article Card Skeleton ────────────────────────────────────────────────────
export const SkeletonArticleCard = () => (
  <div className="glass-card rounded-3xl p-5 space-y-3">
    <div className="flex justify-between">
      <div className="skeleton-shimmer h-5 w-20 rounded-full" />
      <div className="skeleton-shimmer h-4 w-16 rounded-md" />
    </div>
    <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
    <div className="skeleton-shimmer h-4 w-full rounded-md" />
    <div className="skeleton-shimmer h-4 w-2/3 rounded-md" />
    <div className="flex justify-between pt-2 border-t border-gray-100">
      <div className="skeleton-shimmer h-4 w-24 rounded-md" />
      <div className="skeleton-shimmer h-4 w-4 rounded-md" />
    </div>
  </div>
);
