import React from 'react';
import { Settings, Bell, BellOff, Sparkles } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { requestNotificationPermission, isNotificationSupported } from '../../utils/notifications';
import { useSettings } from '../../hooks/useSettings';

interface HeaderProps {
  onOpenSettings: () => void;
  urgentCount: number;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, urgentCount }) => {
  const { settings, updateSetting } = useSettings();

  const handleToggleNotification = async () => {
    if (!isNotificationSupported()) {
      return;
    }
    try {
      if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
        const res = await requestNotificationPermission();
        if (res === 'granted') {
          await updateSetting({ notificationsEnabled: true });
        } else {
          await updateSetting({ notificationsEnabled: false });
        }
      } else {
        await updateSetting({ notificationsEnabled: !settings.notificationsEnabled });
      }
    } catch (err) {
      console.warn('Error toggling notifications:', err);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center shadow-md shadow-emerald-600/20 text-white font-black text-lg">
            <span className="translate-y-px">S</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-black tracking-tight text-slate-900 leading-none">
                Scan<span className="text-emerald-600">2</span>Save
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                PWA
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium leading-none mt-0.5">
              Zero-Waste Pantry
            </p>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          <PWAInstallButton compact />

          {/* Notification quick toggle */}
          <button
            onClick={handleToggleNotification}
            title={settings.notificationsEnabled ? 'Expiry notifications on' : 'Enable expiry reminders'}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95 transition relative"
            aria-label="Notification settings"
          >
            {settings.notificationsEnabled ? (
              <Bell className="w-5 h-5 text-emerald-600" />
            ) : (
              <BellOff className="w-5 h-5 text-slate-400" />
            )}
            {urgentCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
            )}
          </button>

          {/* Settings gear */}
          <button
            onClick={onOpenSettings}
            title="Settings & Data Management"
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95 transition"
            aria-label="Open settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
