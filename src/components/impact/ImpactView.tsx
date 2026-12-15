import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  Award,
  DollarSign,
  Trash2,
  CheckCircle2,
  Flame,
  Leaf,
  Droplets,
  Calendar,
} from 'lucide-react';
import { PantryItem } from '../../types';
import { useSettings } from '../../hooks/useSettings';

interface ImpactViewProps {
  allItems: PantryItem[];
}

export const ImpactView: React.FC<ImpactViewProps> = ({ allItems }) => {
  const { settings } = useSettings();
  const [timeframe, setTimeframe] = useState<'month' | 'all'>('month');

  // Filter items based on timeframe (this month or all time)
  const currentMonthStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const relevantItems = useMemo(() => {
    if (timeframe === 'month') {
      return allItems.filter((i) => {
        const dateStr = i.statusAt || i.addedAt;
        return dateStr && dateStr.startsWith(currentMonthStr);
      });
    }
    return allItems;
  }, [allItems, timeframe, currentMonthStr]);

  // Consumed vs Wasted counts & money
  const consumedItems = useMemo(
    () => relevantItems.filter((i) => i.status === 'consumed'),
    [relevantItems]
  );
  const discardedItems = useMemo(
    () => relevantItems.filter((i) => i.status === 'discarded'),
    [relevantItems]
  );
  const donatedItems = useMemo(
    () => relevantItems.filter((i) => i.status === 'donated'),
    [relevantItems]
  );

  const totalActioned = consumedItems.length + discardedItems.length + donatedItems.length;
  const saveRate = totalActioned > 0 ? Math.round(((consumedItems.length + donatedItems.length) / totalActioned) * 100) : 100;

  // Money wasted vs money saved
  const moneyWasted = useMemo(() => {
    return discardedItems.reduce((acc, curr) => acc + (curr.price || 0), 0);
  }, [discardedItems]);

  const moneySaved = useMemo(() => {
    return (
      consumedItems.reduce((acc, curr) => acc + (curr.price || 0), 0) +
      donatedItems.reduce((acc, curr) => acc + (curr.price || 0), 0)
    );
  }, [consumedItems, donatedItems]);

  // Waste streak calculation: consecutive days in the last 30 days without any discarded items
  const streakDays = useMemo(() => {
    // Check discarded items timestamps
    const discardedDates = new Set(
      allItems
        .filter((i) => i.status === 'discarded' && i.statusAt)
        .map((i) => i.statusAt!.slice(0, 10))
    );

    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(now);
      checkDate.setDate(now.getDate() - i);
      const iso = checkDate.toISOString().slice(0, 10);
      if (discardedDates.has(iso)) {
        break;
      }
      streak++;
    }
    return streak;
  }, [allItems]);

  // Weekly breakdown for Recharts (last 4 calendar weeks)
  const chartData = useMemo(() => {
    const weeks: Record<string, { name: string; consumed: number; wasted: number }> = {};
    const now = new Date();

    // Prepare 4 weekly buckets
    for (let w = 3; w >= 0; w--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - w * 7);
      const label = `W-${4 - w}`;
      weeks[w] = { name: label, consumed: 0, wasted: 0 };
    }

    // Populate from all actioned items
    allItems.forEach((item) => {
      if (!item.statusAt) return;
      const itemDate = new Date(item.statusAt);
      const diffDays = Math.floor((now.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays >= 0 && diffDays < 28) {
        const bucket = Math.floor(diffDays / 7);
        const targetKey = 3 - bucket;
        if (weeks[targetKey]) {
          if (item.status === 'consumed' || item.status === 'donated') {
            weeks[targetKey].consumed += 1;
          } else if (item.status === 'discarded') {
            weeks[targetKey].wasted += 1;
          }
        }
      }
    });

    return Object.values(weeks);
  }, [allItems]);

  // Environmental impact estimates
  const co2SavedKg = Math.round(consumedItems.length * 1.8);
  const waterSavedLiters = Math.round(consumedItems.length * 420);

  return (
    <div className="px-4 py-4 max-w-md mx-auto pb-28 space-y-4">
      {/* Timeframe switch */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">Food Waste Impact</h2>
          <p className="text-xs text-slate-500 font-medium">Tracking household waste reduction</p>
        </div>

        <div className="flex bg-slate-200/80 p-0.5 rounded-xl text-xs font-bold shadow-2xs">
          <button
            onClick={() => setTimeframe('month')}
            className={`px-3 py-1.5 rounded-lg transition ${
              timeframe === 'month'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => setTimeframe('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              timeframe === 'all'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Streak & Waste-Prevention Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white p-5 shadow-xl shadow-emerald-700/20 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-white/20 backdrop-blur-xs">
              <Flame className="w-6 h-6 text-amber-300 fill-amber-300" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-200">
                Current Waste-Free Streak
              </span>
              <h3 className="text-2xl font-black text-white leading-none">
                {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
              </h3>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-200 block">
              Save Rate
            </span>
            <span className="text-2xl font-black text-white leading-none">
              {saveRate}%
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-black/20 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-emerald-300 h-full rounded-full transition-all duration-500"
            style={{ width: `${saveRate}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-emerald-100">
          <span>{consumedItems.length + donatedItems.length} items saved on time</span>
          <span>{discardedItems.length} wasted</span>
        </div>
      </div>

      {/* Money Metrics: Money Saved vs Money Wasted */}
      <div className="grid grid-cols-2 gap-3">
        {/* Money Wasted (Red) */}
        <div className="p-4 rounded-3xl bg-white border border-rose-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-800">Money Wasted</span>
            <div className="p-1.5 rounded-xl bg-rose-100 text-rose-600">
              <Trash2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-rose-700">
            {settings.currency}{moneyWasted.toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {discardedItems.length} discarded items
          </p>
        </div>

        {/* Money Saved (Green) */}
        <div className="p-4 rounded-3xl bg-white border border-emerald-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-800">Money Saved</span>
            <div className="p-1.5 rounded-xl bg-emerald-100 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-700">
            {settings.currency}{moneySaved.toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {consumedItems.length} consumed on time
          </p>
        </div>
      </div>

      {/* Recharts Bar Chart: Weekly Food Waste vs Saved */}
      <div className="p-4.5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Weekly Activity (Last 4 Weeks)
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">Items count</span>
        </div>

        <div className="w-full h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                  border: 'none',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                iconType="circle"
              />
              <Bar dataKey="consumed" name="Consumed on time" fill="#16a34a" radius={[6, 6, 0, 0]} />
              <Bar dataKey="wasted" name="Discarded / Expired" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Eco-Impact Savings Card */}
      <div className="p-4 rounded-3xl bg-emerald-50/70 border border-emerald-200/90 space-y-3">
        <div className="flex items-center gap-2 text-emerald-950 font-bold text-xs uppercase tracking-wider">
          <Award className="w-4 h-4 text-emerald-700" />
          <span>Planet Earth Impact</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-emerald-100 shadow-2xs">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 text-[10px] block font-medium">CO₂ Prevented</span>
              <strong className="text-slate-900 text-sm font-black">~{co2SavedKg} kg</strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-emerald-100 shadow-2xs">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-500 text-[10px] block font-medium">Water Conserved</span>
              <strong className="text-slate-900 text-sm font-black">~{waterSavedLiters} L</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
