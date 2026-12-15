import React, { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { PantryItem } from '../../types';
import { useSettings } from '../../hooks/useSettings';

interface DiscardPriceModalProps {
  item: PantryItem | null;
  onClose: () => void;
  onConfirmDiscard: (id: string, price?: number) => void;
}

export const DiscardPriceModal: React.FC<DiscardPriceModalProps> = ({
  item,
  onClose,
  onConfirmDiscard,
}) => {
  const { settings } = useSettings();
  const [priceInput, setPriceInput] = useState<string>(
    item?.price !== undefined ? String(item.price) : ''
  );

  if (!item) return null;

  const handleConfirm = () => {
    const parsed = priceInput.trim() !== '' ? parseFloat(priceInput) : undefined;
    onConfirmDiscard(item.id, !isNaN(parsed || NaN) ? parsed : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-rose-600">
            <Trash2 className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900">Mark as Discarded</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3.5">
          <p className="text-xs text-slate-600 leading-relaxed">
            Discarding <strong className="text-slate-900">{item.name}</strong>. To track financial waste on your Impact dashboard, what was the estimated cost?
          </p>

          <div>
            <label htmlFor="discard-item-cost" className="block text-xs font-bold text-slate-700 mb-1">
              Estimated Cost ({settings.currency})
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                {settings.currency}
              </span>
              <input
                id="discard-item-cost"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                autoFocus
                className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-rose-500 focus:outline-none"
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
            className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-700 transition flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Trash2 className="w-4 h-4" />
            <span>Confirm Discard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
