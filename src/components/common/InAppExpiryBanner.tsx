import React, { useState } from 'react';
import { AlertTriangle, ChevronRight, X } from 'lucide-react';
import { PantryItem } from '../../types';
import { calculateDaysRemaining } from '../../utils/dateUtils';

interface InAppExpiryBannerProps {
  items: PantryItem[];
  reminderDays: number;
  onFilterUrgent: () => void;
}

export const InAppExpiryBanner: React.FC<InAppExpiryBannerProps> = ({
  items,
  reminderDays,
  onFilterUrgent,
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const urgentItems = items.filter((item) => {
    if (item.status !== 'active') return false;
    const days = calculateDaysRemaining(item.expiryDate);
    return days <= reminderDays;
  });

  if (urgentItems.length === 0) return null;

  const expiredCount = urgentItems.filter((i) => calculateDaysRemaining(i.expiryDate) < 0).length;
  const expiringSoonCount = urgentItems.length - expiredCount;

  return (
    <div className="mx-4 mt-3 mb-1 overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-amber-500/15 border border-amber-300/80 p-3.5 shadow-sm animate-in fade-in duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-700 shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
              Pantry Expiry Alert
            </h4>
            <p className="text-xs text-amber-900 mt-0.5 font-medium leading-relaxed">
              {expiredCount > 0 ? (
                <>
                  <span className="font-bold text-rose-700">{expiredCount} expired</span>
                  {expiringSoonCount > 0 && ` and ${expiringSoonCount} expiring within ${reminderDays} days.`}
                </>
              ) : (
                <>
                  <span className="font-bold text-amber-800">{urgentItems.length} items</span> expiring within the next {reminderDays} days!
                </>
              )}
            </p>
            <button
              onClick={onFilterUrgent}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:text-amber-950 underline decoration-amber-400 underline-offset-2"
            >
              <span>View urgent items</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg text-amber-700/70 hover:text-amber-900 hover:bg-amber-100/60 transition"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
