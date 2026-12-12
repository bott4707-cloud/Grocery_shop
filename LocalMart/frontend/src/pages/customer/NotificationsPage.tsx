import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, MessageSquare, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils/format';

export const NotificationsPage: React.FC = () => {
  const { notifications, currentUser, markNotificationRead, markAllNotificationsRead, clearNotifications } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const scoped = notifications.filter((n) => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    return !n.userId || n.userId === currentUser.id;
  });
  const unreadCount = scoped.filter((n) => !n.isRead).length;
  const displayed = scoped.filter((n) => (filter === 'unread' ? !n.isRead : true));

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#168A55] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-[#172B4D]">
              Notifications & Order Updates ({unreadCount} unread)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Mock in-app notifications structured for future Email, SMS, WhatsApp, and Push integration.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilter(filter === 'all' ? 'unread' : 'all')}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E4EBE6] text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {filter === 'all' ? 'Show Unread Only' : 'Show All'}
          </button>
          <button
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
          <button
            onClick={clearNotifications}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Clear
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-12 text-center space-y-2">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-[#172B4D]">No notifications</div>
          <p className="text-xs text-slate-500">
            Order confirmations, shipment milestones, and delivery updates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`rounded-2xl border p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4 transition-all cursor-pointer ${
                n.isRead
                  ? 'bg-white border-[#E4EBE6]'
                  : 'bg-emerald-50/70 border-[#168A55]/40 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div
                  className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                    n.isRead ? 'bg-slate-300' : 'bg-[#168A55]'
                  }`}
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#172B4D]">{n.title}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {n.channelHint}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600">{n.message}</p>
                  <div className="text-[11px] text-slate-400">{formatDateTime(n.timestamp)}</div>
                </div>
              </div>

              {n.orderId && (
                <Link
                  to={`/track/${n.orderId}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#172B4D] hover:bg-[#168A55] text-white text-xs font-semibold shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Track {n.orderId}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
