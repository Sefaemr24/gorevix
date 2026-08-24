import React, { useState } from 'react';
import {
  Bell,
  X,
  CheckCheck,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
  ArrowDownCircle,
  FileCheck2,
  Share2,
  Users,
  MessageSquare,
  Sparkles,
  Info,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import type { AppNotification, ActiveTab } from '../types';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  unreadCount: number;
  onMarkAsRead: (id?: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearAll: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearAll,
  onNavigateTab,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'approved' | 'rejected'>('all');

  if (!isOpen) return null;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'approved') return n.status === 'approved';
    if (filter === 'rejected') return n.status === 'rejected';
    return true;
  });

  const getNotificationIcon = (notif: AppNotification) => {
    switch (notif.type) {
      case 'deposit':
        return notif.status === 'approved' ? (
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
        );
      case 'withdrawal':
        return notif.status === 'approved' ? (
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <ArrowDownCircle className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <ArrowDownCircle className="w-5 h-5" />
          </div>
        );
      case 'task_submission':
        return notif.status === 'approved' ? (
          <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
        );
      case 'account':
        return notif.status === 'approved' ? (
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Share2 className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <Share2 className="w-5 h-5" />
          </div>
        );
      case 'team':
        return (
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
        );
      case 'balance':
        return (
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        );
      case 'support':
        return (
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
            <Info className="w-5 h-5" />
          </div>
        );
    }
  };

  const getStatusBadge = (status: AppNotification['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" />
            ONAYLANDI
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3 h-3" />
            REDDEDİLDİ
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3 h-3" />
            BEKLİYOR
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Info className="w-3 h-3" />
            BİLDİRİM
          </span>
        );
    }
  };

  const handleNotificationClick = (notif: AppNotification) => {
    if (!notif.isRead) {
      onMarkAsRead(notif.id);
    }

    if (!onNavigateTab) return;

    // Navigate to related view
    switch (notif.type) {
      case 'deposit':
      case 'balance':
        onNavigateTab('balance');
        onClose();
        break;
      case 'withdrawal':
        onNavigateTab('withdraw');
        onClose();
        break;
      case 'task_submission':
        onNavigateTab('proofs');
        onClose();
        break;
      case 'account':
        onNavigateTab('accounts');
        onClose();
        break;
      case 'team':
        onNavigateTab('team');
        onClose();
        break;
      case 'support':
        onNavigateTab('support');
        onClose();
        break;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="relative p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-emerald-400">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full animate-ping" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Bildirimler</h3>
                {unreadCount > 0 ? (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {unreadCount} yeni
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-400">
                    Hepsi okundu
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Hesap, bakiye, görev ve ödeme onay durumlarınız
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {notifications.length > 0 && (
              <>
                <button
                  onClick={onMarkAllAsRead}
                  title="Tümünü Okundu İşaretle"
                  className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 transition flex items-center gap-1 text-xs font-semibold"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span className="hidden sm:inline">Tümünü Oku</span>
                </button>
                <button
                  onClick={onClearAll}
                  title="Tüm Bildirimleri Temizle"
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition flex items-center gap-1 text-xs font-semibold"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Temizle</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-950/30 border-b border-slate-800/60 overflow-x-auto text-xs">
          {[
            { id: 'all', label: 'Tümü', count: notifications.length },
            { id: 'unread', label: 'Okunmamış', count: unreadCount },
            {
              id: 'approved',
              label: 'Onaylananlar',
              count: notifications.filter((n) => n.status === 'approved').length,
            },
            {
              id: 'rejected',
              label: 'Reddedilenler',
              count: notifications.filter((n) => n.status === 'rejected').length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                filter === tab.id
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                  filter === tab.id
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Notification List Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 divide-y divide-slate-800/40">
          {filteredNotifications.length === 0 ? (
            <div className="py-14 text-center">
              <div className="w-14 h-14 rounded-3xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-center text-slate-500 mx-auto mb-3">
                <Bell className="w-7 h-7" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Bildirim Bulunmuyor</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                {filter === 'unread'
                  ? 'Harika! Tüm bildirimlerinizi okudunuz.'
                  : 'Görev onayları, bakiye ve işlem bildirimleriniz burada görüntülenecektir.'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const isUnread = !notif.isRead;
              return (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`pt-2.5 first:pt-0 group relative p-3.5 rounded-2xl transition cursor-pointer flex items-start gap-3.5 border ${
                    isUnread
                      ? 'bg-slate-800/40 hover:bg-slate-800/70 border-emerald-500/30'
                      : 'bg-slate-950/40 hover:bg-slate-800/30 border-transparent hover:border-slate-800'
                  }`}
                >
                  {/* Unread indicator bullet */}
                  {isUnread && (
                    <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                  )}

                  {/* Icon */}
                  {getNotificationIcon(notif)}

                  {/* Body Content */}
                  <div className="flex-1 min-w-0 pr-6">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-xs font-bold text-white">{notif.title}</span>
                      {getStatusBadge(notif.status)}
                      {notif.amount !== undefined && notif.amount > 0 && (
                        <span className="text-[11px] font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                          {notif.status === 'approved' ? '+' : ''}
                          {formatCurrency(notif.amount)}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed break-words">
                      {notif.message}
                    </p>

                    <div className="flex items-center justify-between mt-2 pt-1 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {formatDate(notif.createdAt)}
                      </span>

                      <div className="flex items-center gap-2 opacity-80 group-hover:opacity-100 transition">
                        <span className="text-[11px] font-semibold text-emerald-400/90 flex items-center gap-0.5 group-hover:underline">
                          <span>Detayı Gör</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteNotification(notif.id);
                          }}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                          title="Sil"
                          aria-label="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info note */}
        <div className="p-3.5 bg-slate-950/70 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Bildirimlerinize tıklayarak ilgili sayfaya anında geçebilirsiniz.</span>
          <button
            onClick={onClose}
            className="py-1 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg transition"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
