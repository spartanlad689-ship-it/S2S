import React, { useState } from 'react';
import {
  Check,
  Trash2,
  HeartHandshake,
  Clock,
  Edit2,
  MoreVertical,
  Calendar,
  Layers,
  AlertTriangle,
  Lock,
  Unlock,
} from 'lucide-react';
import { PantryItem } from '../../types';
import { getExpiryStatus, formatDateDisplay } from '../../utils/dateUtils';
import { getCategoryById } from '../../db/categories';
import { useSettings } from '../../hooks/useSettings';

interface ItemCardProps {
  item: PantryItem;
  onMarkConsumed: (id: string) => void;
  onRequestDiscard: (item: PantryItem) => void;
  onMarkDonated: (id: string) => void;
  onRequestExtend: (item: PantryItem) => void;
  onRequestEdit: (item: PantryItem) => void;
  onDeleteItem: (id: string) => void;
  onToggleOpened: (id: string) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onMarkConsumed,
  onRequestDiscard,
  onMarkDonated,
  onRequestExtend,
  onRequestEdit,
  onDeleteItem,
  onToggleOpened,
}) => {
  const { settings } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const status = getExpiryStatus(item.expiryDate);
  const cat = getCategoryById(item.category);

  return (
    <div
      className={`relative rounded-3xl bg-white border transition-all shadow-xs hover:shadow-md ${
        status.urgency === 'urgent'
          ? 'border-rose-200/90 shadow-rose-100/50'
          : status.urgency === 'soon'
          ? 'border-amber-200/90 shadow-amber-100/40'
          : 'border-slate-200/80 shadow-slate-100/60'
      }`}
    >
      {/* Top accent indicator strip */}
      <div
        className={`h-1.5 w-full rounded-t-3xl ${
          status.urgency === 'urgent'
            ? 'bg-gradient-to-r from-rose-500 to-rose-600'
            : status.urgency === 'soon'
            ? 'bg-gradient-to-r from-amber-400 to-amber-500'
            : 'bg-gradient-to-r from-emerald-500 to-green-500'
        }`}
      />

      <div className="p-3.5 sm:p-4">
        {/* Header row: thumbnail/emoji + name/brand + more menu */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-3 min-w-0">
            {/* Visual thumbnail */}
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 text-2xl overflow-hidden border border-slate-200/70 shadow-2xs">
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
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 truncate leading-snug">
                  {item.name}
                </h3>
                {item.opened && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    Opened
                  </span>
                )}
              </div>

              {item.brand && (
                <p className="text-xs text-slate-500 truncate leading-none mt-0.5">
                  {item.brand}
                </p>
              )}

              {/* Quantity, Unit & Zone */}
              <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-600 flex-wrap">
                <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-md">
                  {item.quantity} {item.unit}
                </span>
                <span className="text-slate-400">&bull;</span>
                <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {item.zone}
                </span>
                {item.price !== undefined && item.price > 0 && (
                  <>
                    <span className="text-slate-400">&bull;</span>
                    <span className="text-slate-700 font-medium">
                      {settings.currency}{item.price.toFixed(2)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* More menu button */}
          <div className="relative shrink-0">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              aria-label="Options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-8 z-30 w-44 rounded-2xl bg-white shadow-xl border border-slate-100 p-1.5 text-xs text-slate-700 animate-in fade-in zoom-in-95">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onRequestEdit(item);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 font-medium transition text-left"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Edit details</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onRequestExtend(item);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 font-medium transition text-left"
                  >
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Extend date</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onMarkDonated(item.id);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 font-medium transition text-left text-blue-600"
                  >
                    <HeartHandshake className="w-3.5 h-3.5 text-blue-600" />
                    <span>Mark as Donated</span>
                  </button>
                  <div className="h-px bg-slate-100 my-1" />
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteItem(item.id);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-medium transition text-left"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Delete item</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Expiry status bar & Opened toggle */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
          {/* Expiry pill */}
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border ${status.colorClass.badge}`}
            >
              {status.daysRemaining <= 2 && (
                <AlertTriangle className="w-3 h-3 stroke-[2.5]" />
              )}
              <span>{status.label}</span>
            </span>

            <span className="text-[11px] text-slate-600 flex items-center gap-1 font-medium">
              <Calendar className="w-3 h-3 text-slate-400" />
              {formatDateDisplay(item.expiryDate, settings.dateFormat)}
            </span>
          </div>

          {/* "Opened" toggle button */}
          <button
            onClick={() => onToggleOpened(item.id)}
            title={
              item.opened
                ? `Opened: shelf life adjusted to ${cat.openedShelfLifeDays} days`
                : `Click to mark opened (${cat.openedShelfLifeDays} days opened life)`
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold transition active:scale-95 ${
              item.opened
                ? 'bg-amber-100/90 text-amber-900 border border-amber-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {item.opened ? (
              <Unlock className="w-3 h-3 text-amber-700" />
            ) : (
              <Lock className="w-3 h-3 text-slate-500" />
            )}
            <span>{item.opened ? 'Opened' : 'Sealed'}</span>
          </button>
        </div>

        {/* Primary Action Row: Consumed | Discarded | Extend */}
        <div className="mt-3 flex items-center gap-2">
          {/* Consumed button */}
          <button
            onClick={() => onMarkConsumed(item.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs active:scale-95 transition"
            title="Mark as Consumed"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Consumed</span>
          </button>

          {/* Discarded button */}
          <button
            onClick={() => onRequestDiscard(item)}
            className="flex items-center justify-center gap-1 py-2 px-3 rounded-2xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 hover:border-rose-200 border border-transparent font-semibold text-xs active:scale-95 transition"
            title="Mark as Discarded"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Discard</span>
          </button>

          {/* Quick Extend button */}
          <button
            onClick={() => onRequestExtend(item)}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 font-semibold text-xs active:scale-95 transition"
            title="Extend expiry date"
            aria-label="Extend expiry"
          >
            <Clock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
