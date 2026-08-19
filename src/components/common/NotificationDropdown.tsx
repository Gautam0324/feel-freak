import React from 'react';
import { Notification } from '../../types';

interface NotificationDropdownProps {
  notifications: Notification[];
  onClose: () => void;
  onSelectNotification: (link?: string) => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications,
  onClose,
  onSelectNotification,
}) => {
  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl z-50 overflow-hidden text-left">
      <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
        <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
          NOTIFICATIONS & ALERTS
        </h3>
        <span className="text-[10px] text-neutral-500 font-mono">
          {notifications.length} Total
        </span>
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-neutral-800">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 font-mono">
            No unread telemetry notifications.
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => onSelectNotification(notif.link)}
              className={`p-4 transition-colors cursor-pointer flex gap-3 ${
                notif.read ? 'bg-neutral-900/40 hover:bg-neutral-900/80' : 'bg-neutral-950/80 hover:bg-neutral-900'
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0 text-sm">
                {notif.type === 'LEVEL_UP' ? '⚡' : notif.type === 'ACHIEVEMENT' ? '🏆' : '🔥'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h4 className="text-xs font-bold text-white truncate">{notif.title}</h4>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug">{notif.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
