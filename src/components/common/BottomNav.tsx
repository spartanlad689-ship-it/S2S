import React from 'react';
import { Refrigerator, Plus, ChefHat, BarChart3 } from 'lucide-react';

export type NavTab = 'pantry' | 'add' | 'recipes' | 'impact';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  urgentCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  urgentCount,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-around relative">
        {/* Pantry Tab */}
        <button
          onClick={() => onTabChange('pantry')}
          className={`flex flex-col items-center justify-center w-16 h-full min-h-[44px] transition-all relative ${
            activeTab === 'pantry'
              ? 'text-emerald-600 font-bold scale-105'
              : 'text-slate-600 hover:text-slate-800'
          }`}
          aria-label="Pantry Dashboard"
        >
          <div className="relative">
            <Refrigerator className="w-5 h-5" />
            {urgentCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-tight">
                {urgentCount}
              </span>
            )}
          </div>
          <span className="text-[11px] mt-1">Pantry</span>
          {activeTab === 'pantry' && (
            <span className="absolute bottom-1 w-6 h-1 rounded-full bg-emerald-600" />
          )}
        </button>

        {/* Center Floating Action Button (FAB) for Add */}
        <button
          onClick={() => onTabChange('add')}
          className={`-translate-y-4 flex flex-col items-center group active:scale-95 transition-transform`}
          aria-label="Add Food Item"
        >
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all ${
              activeTab === 'add'
                ? 'bg-emerald-700 text-white ring-4 ring-emerald-100 shadow-emerald-600/40'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-600/30'
            }`}
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </div>
          <span
            className={`text-[11px] font-bold mt-0.5 ${
              activeTab === 'add' ? 'text-emerald-700' : 'text-slate-600'
            }`}
          >
            Add
          </span>
        </button>

        {/* Recipes Tab */}
        <button
          onClick={() => onTabChange('recipes')}
          className={`flex flex-col items-center justify-center w-16 h-full min-h-[44px] transition-all relative ${
            activeTab === 'recipes'
              ? 'text-emerald-600 font-bold scale-105'
              : 'text-slate-600 hover:text-slate-800'
          }`}
          aria-label="Zero-Waste Recipes"
        >
          <ChefHat className="w-5 h-5" />
          <span className="text-[11px] mt-1">Recipes</span>
          {activeTab === 'recipes' && (
            <span className="absolute bottom-1 w-6 h-1 rounded-full bg-emerald-600" />
          )}
        </button>

        {/* Impact Tab */}
        <button
          onClick={() => onTabChange('impact')}
          className={`flex flex-col items-center justify-center w-16 h-full min-h-[44px] transition-all relative ${
            activeTab === 'impact'
              ? 'text-emerald-600 font-bold scale-105'
              : 'text-slate-600 hover:text-slate-800'
          }`}
          aria-label="Waste Impact & Savings"
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[11px] mt-1">Impact</span>
          {activeTab === 'impact' && (
            <span className="absolute bottom-1 w-6 h-1 rounded-full bg-emerald-600" />
          )}
        </button>
      </div>
    </nav>
  );
};
