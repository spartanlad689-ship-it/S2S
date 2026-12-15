import React from 'react';
import { Sparkles, Check, Clock, AlertCircle } from 'lucide-react';
import { PantryItem } from '../../types';
import { getExpiryStatus, formatDateDisplay } from '../../utils/dateUtils';
import { getCategoryById } from '../../db/categories';
import { useSettings } from '../../hooks/useSettings';

interface UseFirstCardProps {
  urgentItems: PantryItem[];
  onMarkConsumed: (id: string) => void;
  onExtend: (item: PantryItem) => void;
}

export const UseFirstCard: React.FC<UseFirstCardProps> = ({
  urgentItems,
  onMarkConsumed,
  onExtend,
}) => {
  const { settings } = useSettings();
  const topThree = urgentItems.slice(0, 3);

  if (topThree.length === 0) return null;

  return (
    <div className="mx-4 mb-4 rounded-3xl bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 text-white p-4.5 shadow-xl shadow-slate-900/10 border border-emerald-800/40 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-rose-500/20 text-rose-400">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              <span>Use First Spotlight</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-300 border border-rose-500/40">
                Top Priority
              </span>
            </h3>
            <p className="text-[11px] text-slate-300">
              Cook or consume these before they spoil
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 relative z-10">
        {topThree.map((item) => {
          const status = getExpiryStatus(item.expiryDate);
          const cat = getCategoryById(item.category);

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/10 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 text-xl overflow-hidden border border-white/10">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span>{cat.icon}</span>
                  )}
                </div>

                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-white truncate leading-tight">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-slate-300 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {item.zone}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
                        status.daysRemaining <= 0
                          ? 'bg-rose-500 text-white animate-pulse'
                          : status.daysRemaining <= 2
                          ? 'bg-rose-500/80 text-white'
                          : 'bg-amber-400 text-slate-900'
                      }`}
                    >
                      {status.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick actions for spotlight items */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onExtend(item)}
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 text-xs transition"
                  title="Extend expiry"
                  aria-label="Extend expiry"
                >
                  <Clock className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onMarkConsumed(item.id)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-sm transition active:scale-95"
                  title="Mark Consumed"
                  aria-label="Mark Consumed"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Used</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
