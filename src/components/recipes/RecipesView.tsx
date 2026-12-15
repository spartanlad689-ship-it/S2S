import React, { useState } from 'react';
import { ChefHat, Check, Clock, Sparkles, Flame, CheckCircle, ArrowRight } from 'lucide-react';
import { PantryItem, RecipeSuggestion } from '../../types';
import { calculateDaysRemaining } from '../../utils/dateUtils';
import confetti from 'canvas-confetti';
import { playSuccessChime } from '../../utils/sound';

interface RecipesViewProps {
  items: PantryItem[];
  onMarkConsumed: (id: string) => void;
}

const RECIPE_TEMPLATES: RecipeSuggestion[] = [
  {
    id: 'fridge_stir_fry',
    title: 'Fridgemate Veggie Stir-Fry',
    difficulty: 'Easy',
    timeMinutes: 15,
    imageEmoji: '🍳',
    description: 'The ultimate zero-waste dish for using up any crisp or softening veggies with rice or noodles.',
    tags: ['Quick', 'High Fiber', 'Vegan-friendly'],
    matchedCategories: ['bell_peppers', 'carrots', 'mushrooms', 'cucumbers', 'leafy_greens', 'onions_garlic', 'tofu_tempeh', 'rice_pasta', 'cooking_oil'],
    ingredients: [
      { name: 'Mixed fresh veggies (chopped)', category: 'bell_peppers', amount: '2 cups' },
      { name: 'Garlic or Onion', category: 'onions_garlic', amount: '2 cloves / 1/2 onion' },
      { name: 'Cooked rice or dry noodles', category: 'rice_pasta', amount: '1 cup' },
      { name: 'Soy sauce or seasoning', category: 'sauces_condiments', amount: '2 tbsp', optional: true },
      { name: 'Cooking oil', category: 'cooking_oil', amount: '1 tbsp' },
    ],
    instructions: [
      'Heat oil in a skillet or wok over medium-high heat.',
      'Sauté minced onion and garlic until fragrant (1-2 mins).',
      'Toss in firmer vegetables first (carrots, peppers), then softer greens.',
      'Add cooked rice or noodles with a dash of sauce and stir-fry for 3 minutes.',
      'Serve hot and enjoy a clean fridge!',
    ],
  },
  {
    id: 'zero_waste_omelette',
    title: 'Savory Clear-Out Frittata / Scramble',
    difficulty: 'Easy',
    timeMinutes: 10,
    imageEmoji: '🥚',
    description: 'Use eggs, cheese, milk and expiring veggies or meats to make a fluffy, protein-packed breakfast.',
    tags: ['High Protein', 'Gluten-Free', 'Comfort Food'],
    matchedCategories: ['eggs', 'milk', 'cheese_hard', 'cheese_soft', 'tomatoes', 'leafy_greens', 'deli_meats', 'butter'],
    ingredients: [
      { name: 'Fresh Eggs', category: 'eggs', amount: '2-3 eggs' },
      { name: 'Splash of Milk', category: 'milk', amount: '2 tbsp', optional: true },
      { name: 'Cheese (shredded or crumbled)', category: 'cheese_hard', amount: '1/4 cup' },
      { name: 'Spinach, Tomatoes, or Greens', category: 'leafy_greens', amount: '1/2 cup' },
      { name: 'Butter or Oil', category: 'butter', amount: '1 tsp' },
    ],
    instructions: [
      'Whisk eggs together with a splash of milk, salt, and pepper.',
      'Melt butter in a pan over medium heat; lightly sauté veggies.',
      'Pour egg mixture over veggies and gently fold until soft curds form.',
      'Top with cheese just before taking off heat so it melts thoroughly.',
    ],
  },
  {
    id: 'hearty_pantry_pasta',
    title: 'One-Pot Rustic Pantry Pasta',
    difficulty: 'Easy',
    timeMinutes: 18,
    imageEmoji: '🍝',
    description: 'A comforting Italian-style dinner utilizing pantry pasta, canned tomatoes, garlic and olive oil.',
    tags: ['Pantry Staples', 'Comfort Food', 'Family Friendly'],
    matchedCategories: ['rice_pasta', 'canned_goods', 'tomatoes', 'onions_garlic', 'cheese_hard', 'cooking_oil', 'spices_herbs'],
    ingredients: [
      { name: 'Dry Pasta', category: 'rice_pasta', amount: '200g' },
      { name: 'Canned or fresh tomatoes', category: 'tomatoes', amount: '1 cup / 1 can' },
      { name: 'Garlic and Herbs', category: 'onions_garlic', amount: 'To taste' },
      { name: 'Olive Oil', category: 'cooking_oil', amount: '2 tbsp' },
      { name: 'Parmesan or Cheddar cheese', category: 'cheese_hard', amount: 'For garnish', optional: true },
    ],
    instructions: [
      'Boil pasta in salted water according to package instructions.',
      'In a wide pan, sizzle garlic and chili flakes in olive oil.',
      'Add crushed tomatoes and simmer on low for 8-10 minutes.',
      'Combine drained pasta directly into the sauce; toss with cheese.',
    ],
  },
  {
    id: 'recovery_soup',
    title: 'Leftover Rescue Soup',
    difficulty: 'Medium',
    timeMinutes: 25,
    imageEmoji: '🍲',
    description: 'Transform cooked leftovers, beans, and softening vegetables into a deeply nourishing broth.',
    tags: ['Zero Waste', 'Warm & Cozy', 'Batch Cook'],
    matchedCategories: ['cooked_leftovers', 'canned_goods', 'pulses_lentils', 'carrots', 'potatoes', 'onions_garlic', 'chicken_fresh', 'soups_broths'],
    ingredients: [
      { name: 'Cooked leftovers or broth', category: 'cooked_leftovers', amount: '2 cups' },
      { name: 'Canned beans or lentils', category: 'pulses_lentils', amount: '1 can / cup' },
      { name: 'Diced potatoes or carrots', category: 'potatoes', amount: '1 cup' },
      { name: 'Spices & Herbs', category: 'spices_herbs', amount: '1 tsp' },
    ],
    instructions: [
      'In a soup pot, sauté onions, garlic, and diced root vegetables.',
      'Add beans/lentils, cooked leftovers, and water or stock.',
      'Bring to a boil, then reduce heat and simmer until vegetables are tender.',
      'Season with black pepper and fresh herbs.',
    ],
  },
  {
    id: 'fresh_smoothie_bowl',
    title: 'Ripe Fruit & Yogurt Smoothie Bowl',
    difficulty: 'Easy',
    timeMinutes: 5,
    imageEmoji: '🥣',
    description: 'Perfect for ripe bananas, soft berries, yogurt and plant milk before they turn.',
    tags: ['Fresh', 'No Cooking', 'Nutritious'],
    matchedCategories: ['bananas', 'berries', 'apples', 'yogurt', 'milk', 'plant_milk', 'cereals_oats', 'jam_honey'],
    ingredients: [
      { name: 'Ripe Bananas', category: 'bananas', amount: '1-2 bananas' },
      { name: 'Berries or sliced fruit', category: 'berries', amount: '1/2 cup' },
      { name: 'Yogurt or Milk', category: 'yogurt', amount: '1/2 cup' },
      { name: 'Oats or seeds for crunch', category: 'cereals_oats', amount: '2 tbsp', optional: true },
    ],
    instructions: [
      'Place ripe bananas, berries, and yogurt in a blender.',
      'Blend until thick and silky smooth.',
      'Pour into a bowl and top with oats, nuts, or a drizzle of honey.',
    ],
  },
];

export const RecipesView: React.FC<RecipesViewProps> = ({ items, onMarkConsumed }) => {
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeSuggestion | null>(null);
  const [usedItemIds, setUsedItemIds] = useState<Record<string, boolean>>({});

  // Active pantry items
  const activeItems = items.filter((i) => i.status === 'active');

  // Find matching items in pantry for recipe categories
  const getPantryMatchesForRecipe = (recipe: RecipeSuggestion) => {
    return activeItems.filter((item) =>
      recipe.matchedCategories.includes(item.category)
    );
  };

  const handleCookRecipe = (recipe: RecipeSuggestion) => {
    const matches = getPantryMatchesForRecipe(recipe);
    // Mark checked matches as consumed
    let consumedCount = 0;
    matches.forEach((item) => {
      if (usedItemIds[item.id] !== false) {
        onMarkConsumed(item.id);
        consumedCount++;
      }
    });

    playSuccessChime();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    setSelectedRecipe(null);
    setUsedItemIds({});
  };

  return (
    <div className="px-4 py-4 max-w-md mx-auto pb-28 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-4 text-white shadow-md">
        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-2xl shrink-0">
          <ChefHat className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Zero-Waste Chef</h2>
          <p className="text-xs text-emerald-100">
            Smart dish ideas using food already sitting in your kitchen
          </p>
        </div>
      </div>

      {/* Recipe list */}
      <div className="space-y-3">
        {RECIPE_TEMPLATES.map((recipe) => {
          const matchedPantryItems = getPantryMatchesForRecipe(recipe);
          const hasMatches = matchedPantryItems.length > 0;

          return (
            <div
              key={recipe.id}
              className="p-4 rounded-3xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-2xl flex items-center justify-center shrink-0 border border-amber-200/60">
                    {recipe.imageEmoji}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      {recipe.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {recipe.timeMinutes} mins
                      </span>
                      <span>&bull;</span>
                      <span>{recipe.difficulty}</span>
                    </div>
                  </div>
                </div>

                {hasMatches && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0">
                    {matchedPantryItems.length} pantry items!
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {recipe.description}
              </p>

              {/* Matched pantry items pill list */}
              {hasMatches && (
                <div className="p-2.5 rounded-2xl bg-emerald-50/60 border border-emerald-100/90 text-xs">
                  <span className="text-[10px] uppercase font-bold text-emerald-900 block mb-1">
                    Matching In Your Pantry:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedPantryItems.map((item) => {
                      const days = calculateDaysRemaining(item.expiryDate);
                      return (
                        <span
                          key={item.id}
                          className="px-2 py-0.5 rounded-lg bg-white border border-emerald-200 text-emerald-950 font-medium text-[11px] flex items-center gap-1 shadow-2xs"
                        >
                          <span>{item.name}</span>
                          <span
                            className={`text-[9px] font-bold px-1 rounded ${
                              days <= 2 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {days}d left
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* View recipe & Cook button */}
              <button
                onClick={() => setSelectedRecipe(recipe)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <span>View Recipe & Cook</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{selectedRecipe.imageEmoji}</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{selectedRecipe.title}</h3>
                  <p className="text-[11px] text-slate-500">{selectedRecipe.timeMinutes} mins &bull; {selectedRecipe.difficulty}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-100"
              >
                &times;
              </button>
            </div>

            <div className="py-4 space-y-4">
              {/* Ingredients list */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Ingredients:
                </h4>
                <div className="space-y-1.5">
                  {selectedRecipe.ingredients.map((ing, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
                    >
                      <span className="text-slate-800 font-medium">{ing.name}</span>
                      <span className="text-slate-500 font-semibold">{ing.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions list */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Preparation Steps:
                </h4>
                <div className="space-y-2">
                  {selectedRecipe.instructions.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pantry items checkoff */}
              {getPantryMatchesForRecipe(selectedRecipe).length > 0 && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <h4 className="text-xs font-bold text-emerald-950 mb-1">
                    Check off items used from pantry:
                  </h4>
                  <p className="text-[11px] text-emerald-800 mb-2">
                    Cooking this will automatically mark checked items as consumed!
                  </p>
                  <div className="space-y-1.5">
                    {getPantryMatchesForRecipe(selectedRecipe).map((item) => {
                      const isChecked = usedItemIds[item.id] !== false;
                      return (
                        <label
                          key={item.id}
                          className="flex items-center gap-2 text-xs font-medium text-slate-800 bg-white p-2 rounded-xl border border-emerald-200/80 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) =>
                              setUsedItemIds((prev) => ({
                                ...prev,
                                [item.id]: e.target.checked,
                              }))
                            }
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>{item.name} ({item.quantity} {item.unit})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleCookRecipe(selectedRecipe)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Flame className="w-4 h-4" />
                <span>Mark as Cooked!</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
