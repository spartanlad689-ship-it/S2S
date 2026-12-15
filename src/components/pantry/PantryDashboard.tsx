import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  Plus,
  RefreshCw,
  Sparkles,
  Inbox,
  X,
  Filter,
} from 'lucide-react';
import { PantryItem, Zone, UrgencyLevel } from '../../types';
import { calculateDaysRemaining } from '../../utils/dateUtils';
import { ItemCard } from './ItemCard';
import { UseFirstCard } from './UseFirstCard';
import { ExtendExpiryModal } from './ExtendExpiryModal';
import { DiscardPriceModal } from './DiscardPriceModal';
import { EditItemModal } from './EditItemModal';
import { clearSampleData, reSeedSampleData } from '../../db/sampleData';
import { useSettings } from '../../hooks/useSettings';

interface PantryDashboardProps {
  items: PantryItem[];
  urgentCount: number;
  soonCount: number;
  freshCount: number;
  onMarkConsumed: (id: string) => void;
  onMarkDiscarded: (id: string, price?: number) => void;
  onMarkDonated: (id: string) => void;
  onExtendExpiryDate: (id: string, newDate: string) => void;
  onUpdateItem: (id: string, updates: Partial<PantryItem>) => void;
  onDeleteItem: (id: string) => void;
  onToggleOpened: (id: string) => void;
  onNavigateAdd: () => void;
  onFilterUrgentRequest?: () => void;
}

const ZONES: (Zone | 'All')[] = [
  'All',
  'Fridge',
  'Freezer',
  'Pantry',
  'Spice Rack',
  'Countertop',
];

type SortOption = 'days_asc' | 'days_desc' | 'name_asc' | 'added_desc';

export const PantryDashboard: React.FC<PantryDashboardProps> = ({
  items,
  urgentCount,
  soonCount,
  freshCount,
  onMarkConsumed,
  onMarkDiscarded,
  onMarkDonated,
  onExtendExpiryDate,
  onUpdateItem,
  onDeleteItem,
  onToggleOpened,
  onNavigateAdd,
}) => {
  const { settings } = useSettings();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState<Zone | 'All'>('All');
  const [selectedUrgency, setSelectedUrgency] = useState<UrgencyLevel | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('days_asc');

  // Modals state
  const [extendingItem, setExtendingItem] = useState<PantryItem | null>(null);
  const [discardingItem, setDiscardingItem] = useState<PantryItem | null>(null);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);

  // Urgent items for "Use First" spotlight
  const urgentItems = useMemo(() => {
    return items.filter((i) => {
      const days = calculateDaysRemaining(i.expiryDate);
      return days <= 2;
    });
  }, [items]);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = item.name.toLowerCase().includes(q);
          const matchesBrand = item.brand?.toLowerCase().includes(q);
          const matchesCategory = item.category.toLowerCase().includes(q);
          if (!matchesName && !matchesBrand && !matchesCategory) return false;
        }

        // Zone filter
        if (selectedZone !== 'All' && item.zone !== selectedZone) {
          return false;
        }

        // Urgency filter
        if (selectedUrgency !== 'all') {
          const days = calculateDaysRemaining(item.expiryDate);
          if (selectedUrgency === 'urgent' && days > 2) return false;
          if (selectedUrgency === 'soon' && (days <= 2 || days > 7)) return false;
          if (selectedUrgency === 'fresh' && days <= 7) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'days_asc') {
          return calculateDaysRemaining(a.expiryDate) - calculateDaysRemaining(b.expiryDate);
        }
        if (sortBy === 'days_desc') {
          return calculateDaysRemaining(b.expiryDate) - calculateDaysRemaining(a.expiryDate);
        }
        if (sortBy === 'name_asc') {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'added_desc') {
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
        }
        return 0;
      });
  }, [items, searchQuery, selectedZone, selectedUrgency, sortBy]);

  const handleClearSampleData = async () => {
    await clearSampleData();
  };

  const handleLoadSampleData = async () => {
    await reSeedSampleData();
  };

  return (
    <div className="pb-28">
      {/* 1. Header Summary Chips: Urgent / Soon / Fresh */}
      <div className="px-4 pt-3 pb-2">
        <div className="grid grid-cols-3 gap-2.5">
          {/* Urgent Chip (RED) */}
          <button
            onClick={() =>
              setSelectedUrgency(selectedUrgency === 'urgent' ? 'all' : 'urgent')
            }
            className={`p-3 rounded-2xl border text-left transition-all active:scale-95 ${
              selectedUrgency === 'urgent'
                ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-400/40 shadow-xs'
                : 'bg-white border-rose-100 hover:border-rose-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
                Urgent
              </span>
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-rose-700">{urgentCount}</span>
              <span className="text-[10px] text-rose-600 font-medium">≤ 2 days</span>
            </div>
          </button>

          {/* Soon Chip (YELLOW) */}
          <button
            onClick={() =>
              setSelectedUrgency(selectedUrgency === 'soon' ? 'all' : 'soon')
            }
            className={`p-3 rounded-2xl border text-left transition-all active:scale-95 ${
              selectedUrgency === 'soon'
                ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/40 shadow-xs'
                : 'bg-white border-amber-100 hover:border-amber-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                Soon
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-amber-800">{soonCount}</span>
              <span className="text-[10px] text-amber-700 font-medium">3-7 days</span>
            </div>
          </button>

          {/* Fresh Chip (GREEN) */}
          <button
            onClick={() =>
              setSelectedUrgency(selectedUrgency === 'fresh' ? 'all' : 'fresh')
            }
            className={`p-3 rounded-2xl border text-left transition-all active:scale-95 ${
              selectedUrgency === 'fresh'
                ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-400/40 shadow-xs'
                : 'bg-white border-emerald-100 hover:border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                Fresh
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-emerald-800">{freshCount}</span>
              <span className="text-[10px] text-emerald-700 font-medium">&gt; 7 days</span>
            </div>
          </button>
        </div>

        {/* Active filter reminder */}
        {selectedUrgency !== 'all' && (
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
            <span>
              Filtering by: <strong className="uppercase text-slate-800">{selectedUrgency}</strong> items
            </span>
            <button
              onClick={() => setSelectedUrgency('all')}
              className="text-emerald-700 font-bold hover:underline flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear filter</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Sample Data Banner if sample data is present */}
      {settings.sampleDataSeeded && (
        <div className="mx-4 my-2 p-2.5 rounded-2xl bg-slate-100 border border-slate-200/90 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-600 min-w-0">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">Sample items loaded for testing</span>
          </div>
          <button
            onClick={handleClearSampleData}
            className="shrink-0 px-2.5 py-1 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs active:scale-95 transition"
          >
            Clear sample data
          </button>
        </div>
      )}

      {/* 3. Use First Spotlight Card (Top 3 most urgent) */}
      {urgentItems.length > 0 && selectedUrgency === 'all' && (
        <UseFirstCard
          urgentItems={urgentItems}
          onMarkConsumed={onMarkConsumed}
          onExtend={(item) => setExtendingItem(item)}
        />
      )}

      {/* 4. Search & Controls */}
      <div className="px-4 mb-3 space-y-2.5">
        <div className="flex items-center gap-2">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search items, brands, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="py-2.5 px-3 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
            aria-label="Sort items"
          >
            <option value="days_asc">Urgent First</option>
            <option value="days_desc">Freshest First</option>
            <option value="name_asc">Name (A-Z)</option>
            <option value="added_desc">Recently Added</option>
          </select>
        </div>

        {/* Zone Horizontal Scroll Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {ZONES.map((zone) => {
            const isSelected = selectedZone === zone;
            return (
              <button
                key={zone}
                onClick={() => setSelectedZone(zone)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition active:scale-95 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {zone === 'All' ? 'All Zones' : zone}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Items List */}
      <div className="px-4 space-y-3">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onMarkConsumed={onMarkConsumed}
              onRequestDiscard={(it) => setDiscardingItem(it)}
              onMarkDonated={onMarkDonated}
              onRequestExtend={(it) => setExtendingItem(it)}
              onRequestEdit={(it) => setEditingItem(it)}
              onDeleteItem={onDeleteItem}
              onToggleOpened={onToggleOpened}
            />
          ))
        ) : (
          /* Empty State */
          <div className="py-12 px-6 rounded-3xl bg-white border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
              <Inbox className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {items.length === 0 ? 'Your pantry is empty!' : 'No items found'}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                {items.length === 0
                  ? 'Start reducing food waste by scanning barcodes or adding pantry items.'
                  : 'Try adjusting your search query, zone, or urgency filters.'}
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              {items.length === 0 ? (
                <>
                  <button
                    onClick={onNavigateAdd}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm hover:bg-emerald-700 active:scale-95 transition flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Item</span>
                  </button>
                  <button
                    onClick={handleLoadSampleData}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs active:scale-95 transition flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Load 8 Sample Items</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedZone('All');
                    setSelectedUrgency('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                >
                  Reset all filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {extendingItem && (
        <ExtendExpiryModal
          item={extendingItem}
          onClose={() => setExtendingItem(null)}
          onExtend={onExtendExpiryDate}
        />
      )}

      {discardingItem && (
        <DiscardPriceModal
          item={discardingItem}
          onClose={() => setDiscardingItem(null)}
          onConfirmDiscard={onMarkDiscarded}
        />
      )}

      {editingItem && (
        <EditItemModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={onUpdateItem}
        />
      )}
    </div>
  );
};
