import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { COMMON_QUICK_PICKS, getCategoryById } from '../../db/categories';
import { Zone } from '../../types';

export interface QuickPickSelection {
  name: string;
  category: string;
  zone: Zone;
  quantity: number;
  unit: string;
}

interface QuickPickGridProps {
  onSelect: (selection: QuickPickSelection) => void;
}

export const QuickPickGrid: React.FC<QuickPickGridProps> = ({ onSelect }) => {
  const [search, setSearch] = useState('');

  const filtered = COMMON_QUICK_PICKS.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-3">
      {/* Search within quick picks */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter fresh items (e.g. Milk, Eggs, Bread)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {filtered.map((item) => {
          const cat = getCategoryById(item.category);
          return (
            <button
              key={item.id}
              onClick={() =>
                onSelect({
                  name: item.name,
                  category: item.category,
                  zone: item.zone,
                  quantity: item.qty,
                  unit: item.unit,
                })
              }
              className="p-3 rounded-2xl bg-white hover:bg-emerald-50/70 border border-slate-200/90 hover:border-emerald-300 text-left transition-all active:scale-95 group shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-2xl group-hover:scale-110 transition-transform">
                  {item.icon}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 group-hover:bg-emerald-100 text-slate-600 group-hover:text-emerald-800">
                  {cat.defaultShelfLifeDays}d
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-800 truncate">
                {item.name}
              </h4>
              <p className="text-[10px] text-slate-400 truncate mt-0.5">
                {item.zone} &bull; {item.qty} {item.unit}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
