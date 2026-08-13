import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, ChevronRight, X } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';
import { useApi } from '../../hooks/useApi';
import { useAsyncData } from '../../hooks/useAsyncData';
import { ApiImage } from '../../components/ApiImage';
import { StaggerContainer, StaggerItem, HoverCard, SkeletonTransition, easeOutSoft } from '../../components/motion';
import { SkeletonArticleCard } from '../../components/SkeletonLoader';

export const KnowledgeHubPage = ({ onBack }) => {
  const api = useApi();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState(null);

  const { data: articles, loading } = useAsyncData(
    () => api.getKnowledgeArticles(selectedCategory === 'All' ? null : selectedCategory),
    { fallback: [], deps: [selectedCategory], cacheKey: `mh_knowledge_${selectedCategory}` }
  );

  const categories = ['All', 'Trimester Guide', 'Nutrition', 'Exercise', 'Mental Health'];

  const filtered = (articles || []).filter((art) => {
    if (search) {
      const q = search.toLowerCase();
      return art.title.toLowerCase().includes(q) || art.summary.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <WellnessPageShell
      icon={BookOpen}
      title="Maternal Health Knowledge Hub"
      subtitle="Categorized educational library & evidence-based maternal wellness guides"
      accentColor="purple"
      onBack={onBack}
    >
      <div className="space-y-6">
        {/* Filter Pills & Search */}
        <div className="glass-card rounded-2xl p-4 border-purple-100/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search library..."
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-purple-400"
            />
          </div>
        </div>

        {/* Article Cards Grid */}
        <SkeletonTransition
          loading={loading}
          skeleton={
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonArticleCard key={i} />)}
            </div>
          }
        >
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <BookOpen className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm font-semibold">No articles found</p>
              <p className="text-xs mt-1">Try a different category or search term</p>
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((art) => (
                <StaggerItem key={art.id}>
                  <HoverCard>
                    <div
                      onClick={() => setActiveArticle(art)}
                      className="glass-card glass-card-purple rounded-3xl overflow-hidden cursor-pointer group flex flex-col"
                    >
                      {/* Article Image Header */}
                      {art.imageQuery && (
                        <ApiImage
                          query={art.imageQuery}
                          alt={art.title}
                          className="h-32 w-full"
                          fallbackGradient="from-purple-100 to-lavender-100"
                        />
                      )}
                      <div className="p-5 space-y-3 flex flex-col justify-between flex-1">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                              {art.category}
                            </span>
                            <span className="text-[10px] text-gray-400">{art.readTime}</span>
                          </div>

                          <h3 className="text-sm font-extrabold text-gray-900 group-hover:text-purple-700 transition-colors leading-snug">
                            {art.title}
                          </h3>

                          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{art.summary}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-purple-50 text-xs font-bold text-purple-600">
                          <span>Read Full Article</span>
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </SkeletonTransition>

        {/* Reading Drawer Modal */}
        <AnimatePresence>
          {activeArticle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
              onClick={() => setActiveArticle(null)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.25, ease: easeOutSoft }}
                className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-purple-100 relative space-y-4 max-h-[85vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setActiveArticle(null)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>

                <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                  {activeArticle.category} • {activeArticle.readTime}
                </span>

                <h2 className="text-xl font-extrabold text-gray-900">{activeArticle.title}</h2>

                {/* Render markdown content as simple formatted text */}
                <div className="border-t border-gray-100 pt-4 prose prose-sm prose-rose max-w-none">
                  <div className="space-y-3 text-xs leading-relaxed text-gray-700">
                    {(activeArticle.contentMarkdown || activeArticle.summary || '').split('\n').map((line, i) => {
                      if (line.startsWith('## ')) return <h3 key={i} className="font-bold text-gray-900 text-sm mt-4">{line.replace('## ', '')}</h3>;
                      if (line.startsWith('### ')) return <h4 key={i} className="font-bold text-gray-900 text-sm mt-3">{line.replace('### ', '')}</h4>;
                      if (line.startsWith('- ')) return <li key={i} className="ml-4">{line.replace('- ', '').replace(/\*\*/g, '')}</li>;
                      if (line.startsWith('> ')) return <p key={i} className="italic text-gray-500 border-l-2 border-purple-200 pl-3">{line.replace('> ', '').replace(/\*/g, '')}</p>;
                      if (line.trim() === '') return null;
                      return <p key={i}>{line.replace(/\*\*/g, '')}</p>;
                    })}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </WellnessPageShell>
  );
};
