import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Star, X, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { getAccurateRecipeImage } from '../../lib/recipeImages';
import { getIngredientImage } from '../../lib/ingredientImages';
import { authFetch } from '../../lib/session';

export default function StepVault({ onCookAgain }) {
  const [activeCard, setActiveCard] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const formatEntry = (item) => {
      const description = item.description || 'Custom recipe saved from your active cooking session.';
      return {
        id: item.id || item._id || `vault-${Date.now()}-${Math.random()}`,
        title: item.title,
        culture: item.culture || 'Saved Dish',
        cookedAt: item.cookedAt
          ? new Date(item.cookedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Recently',
        prepTime: item.prepTime || '20m',
        difficulty: item.difficulty || 'Easy',
        rating: item.rating || 5,
        image:
          item.image ||
          getAccurateRecipeImage(item.title, description, item.dishType),
        description,
        imageCredit: item.imageCredit || null,
        ingredients:
          Array.isArray(item.ingredients) && item.ingredients.length > 0
            ? item.ingredients
            : [],
        steps:
          Array.isArray(item.steps) && item.steps.length > 0
            ? item.steps
            : [],
      };
    };

    authFetch('/api/vault')
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        const items = json.success && Array.isArray(json.data) ? json.data : [];
        setRecipes(items.map(formatEntry));
      })
      .catch((err) => {
        console.error('Failed to load saved recipes:', err);
        if (!cancelled) setRecipes([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveCard(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
        {[1, 2].map((n) => (
          <div key={n} className="h-72 rounded-3xl bg-neutral-100 border border-neutral-200" />
        ))}
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="p-12 text-center space-y-2 border border-dashed border-neutral-200 rounded-3xl">
        <p className="text-sm font-mono text-neutral-500">No saved recipes yet.</p>
        <p className="text-xs font-mono text-neutral-400">
          Cook a recipe and save it to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Grid of Expandable Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {recipes.map((card) => (
          <motion.div
            layoutId={`card-${card.id}`}
            key={card.id}
            onClick={() => setActiveCard(card)}
            className="p-5 rounded-3xl bg-white border border-neutral-200/90 hover:border-neutral-400 hover:shadow-md cursor-pointer flex flex-col justify-between transition-all group"
          >
            <div className="space-y-4">
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-neutral-100">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-mono text-white tracking-wider">
                  {card.culture}
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-mono text-neutral-900 tracking-wider font-semibold">
                  {card.cookedAt}
                </span>
                {card.imageCredit && (
                  <a
                    href={card.imageCredit.sourceUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-2 right-2 max-w-[80%] truncate rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-mono text-white/90 backdrop-blur-md hover:bg-black/75"
                  >
                    Photo: {card.imageCredit.author} · {card.imageCredit.license}
                  </a>
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-neutral-900 tracking-tight group-hover:text-black">
                  {card.title}
                </h3>
                <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                  {card.description}
                </p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(card.rating || 5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>

              <div className="flex items-center gap-1 text-xs font-mono font-semibold text-neutral-900 group-hover:translate-x-1 transition-transform">
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Expandable Modal */}
      <AnimatePresence>
        {activeCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveCard(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              layoutId={`card-${activeCard.id}`}
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white rounded-3xl border border-neutral-200 shadow-2xl z-10 p-6 sm:p-8 space-y-6"
            >
              <button
                onClick={() => setActiveCard(null)}
                className="absolute top-5 right-5 p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 transition-colors z-20"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-21/9 rounded-2xl overflow-hidden bg-neutral-100">
                <img
                  src={activeCard.image}
                  alt={activeCard.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-xs font-mono text-white">
                  Cooked: {activeCard.cookedAt}
                </span>
                {activeCard.imageCredit && (
                  <a
                    href={activeCard.imageCredit.sourceUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-3 right-3 max-w-[70%] truncate rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-mono text-white/90 backdrop-blur-md hover:bg-black/80"
                  >
                    Photo: {activeCard.imageCredit.author} · {activeCard.imageCredit.license}
                  </a>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-neutral-100 text-neutral-700">
                    {activeCard.culture}
                  </span>
                  <span className="text-xs font-mono text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {activeCard.prepTime}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                  {activeCard.title}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {activeCard.description}
                </p>
              </div>

              {activeCard.ingredients?.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-neutral-100">
                  <h4 className="text-xs font-mono uppercase text-neutral-900 font-semibold tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Recipe Ingredients Used</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {activeCard.ingredients.map((ing, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-neutral-50 border border-neutral-100">
                        <img
                          src={getIngredientImage(ing.name)}
                          alt=""
                          loading="lazy"
                          className="w-7 h-7 rounded-lg object-cover bg-neutral-100 border border-neutral-200/70 shrink-0"
                        />
                        <span className="font-medium text-neutral-800">{ing.name}</span>
                        <span className="text-neutral-400 font-mono ml-auto">({ing.amount})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeCard.steps?.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-neutral-100">
                  <h4 className="text-xs font-mono uppercase text-neutral-900 font-semibold tracking-wider">
                    Preparation Method
                  </h4>
                  <div className="space-y-2">
                    {activeCard.steps.map((step, i) => (
                      <div key={i} className="flex items-start gap-3 text-xs text-neutral-700 p-2.5 rounded-xl bg-neutral-50/50">
                        <span className="w-5 h-5 rounded-full bg-neutral-900 text-white font-mono text-[10px] flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <p className="leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-neutral-100">
                <button
                  onClick={() => {
                    setActiveCard(null);
                    onCookAgain(activeCard);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-neutral-900 text-white font-mono text-xs hover:bg-neutral-800 transition-all shadow-xl shadow-black/10"
                >
                  <span>LOAD INTO AUDIT &amp; COOK AGAIN</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
