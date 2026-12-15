import React, { useState } from 'react';
import { X, Calendar, Plus, Check } from 'lucide-react';
import { PantryItem } from '../../types';
import { addDaysToDate, formatDateDisplay, getTodayIso } from '../../utils/dateUtils';
import { useSettings } from '../../hooks/useSettings';

interface ExtendExpiryModalProps {
  item: PantryItem | null;
  onClose: () => void;
  onExtend: (id: string, newDate: string) => void;
}

export const ExtendExpiryModal: React.FC<ExtendExpiryModalProps> = ({
  item,
  onClose,
  onExtend,
}) => {
  const { settings } = useSettings();
  const [selectedDate, setSelectedDate] = useState<string>(
    item ? addDaysToDate(item.expiryDate, 3) : getTodayIso()
  );

  if (!item) return null;

  const quickAdds = [
    { label: '+2 Days', days: 2 },
    { label: '+5 Days', days: 5 },
    { label: '+1 Week', days: 7 },
    { label: '+2 Weeks', days: 14 },
    { label: '+1 Month', days: 30 },
  ];

  const handleApplyQuickAdd = (days: number) => {
    // If expired, add days from today; if not, add days from current expiry
    const base = item.expiryDate < getTodayIso() ? getTodayIso() : item.expiryDate;
    setSelectedDate(addDaysToDate(base, days));
  };

  const handleConfirm = () => {
    if (!selectedDate) return;
    onExtend(item.id, selectedDate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Extend Expiry Date</h3>
            <p className="text-xs text-slate-500 truncate max-w-[240px]">{item.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-4">
          <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <div>
              <span className="text-slate-500 block">Current Expiry</span>
              <span className="font-semibold text-slate-700">
                {formatDateDisplay(item.expiryDate, settings.dateFormat)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-emerald-600 block font-medium">New Expiry</span>
              <span className="font-bold text-emerald-700 text-sm">
                {formatDateDisplay(selectedDate, settings.dateFormat)}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Quick Extension
            </label>
            <div className="grid grid-cols-3 gap-2">
              {quickAdds.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => handleApplyQuickAdd(q.days)}
                  className="py-2 px-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/70 active:scale-95 transition"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="custom-expiry-date" className="block text-xs font-bold text-slate-700 mb-1.5">
              Or pick custom date:
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="custom-expiry-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save New Date</span>
          </button>
        </div>
      </div>
    </div>
  );
};
