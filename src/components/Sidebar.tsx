import React, { useState } from 'react';
import {
  Home,
  CheckSquare,
  PlusCircle,
  FileCheck2,
  Share2,
  Users,
  Wallet,
  ArrowDownCircle,
  User as UserIcon,
  HelpCircle,
  Shield,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ShieldAlert,
  Bell,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { formatCurrency } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';
import type { User, ActiveTab } from '../types';

interface SidebarProps {
  user: User | null;
  activeTab: ActiveTab | 'admin';
  setActiveTab: (tab: ActiveTab | 'admin') => void;
  onLogout: () => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
  unreadNotificationsCount?: number;
  onOpenNotifications?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  isOpenMobile,
  setIsOpenMobile,
  unreadNotificationsCount = 0,
  onOpenNotifications,
}) => {
  const { palette } = useTheme();

  // Navigation order:
  // - görevKazan logosu
  // - Ana Sayfa
  // - Görevler
  // - Görev Ver
  // - Kanıtlarım
  // - Hesaplarım
  // - Ekiplerim
  // - Bakiye / Kazançlarım
  // - Çekim
  // - Profil
  // - Destek
  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'tasks', label: 'Görevler', icon: CheckSquare },
    { id: 'create_task', label: 'Görev Ver', icon: PlusCircle },
    { id: 'proofs', label: 'Kanıtlarım', icon: FileCheck2 },
    { id: 'accounts', label: 'Hesaplarım', icon: Share2 },
    { id: 'team', label: 'Ekiplerim', icon: Users },
    { id: 'balance', label: 'Bakiye / Kazançlarım', icon: Wallet },
    { id: 'withdraw', label: 'Çekim', icon: ArrowDownCircle },
    { id: 'profile', label: 'Profil', icon: UserIcon },
    { id: 'support', label: 'Destek', icon: HelpCircle },
  ];

  // Strictly check if user has admin/yonetici role
  const isAdminOrYonetici = user && (user.role === 'admin' || user.role === 'yonetici');

  const handleNav = (tab: ActiveTab | 'admin') => {
    setActiveTab(tab);
    setIsOpenMobile(false);
  };

  const content = (
    <div className="flex flex-col h-full bg-slate-950 border-r border-slate-800/80 text-slate-100">
      {/* Brand Logo Header */}
      <div className="p-5 flex items-center justify-between border-b border-slate-800/80">
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 text-left focus:outline-none"
          aria-label="Ana Sayfa"
        >
          <BrandLogo size="md" />
        </button>

        {/* Mobile close button */}
        <button
          onClick={() => setIsOpenMobile(false)}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900"
          aria-label="Menüyü Kapat"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Mini Profile & Balance Card */}
      {user && (
        <div className="p-4 mx-3 my-2 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/90 border border-slate-800">
          <div className="flex items-center gap-3 mb-2.5">
            <div
              className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${palette.classes.avatarGradient} flex items-center justify-center font-black text-white text-xs shrink-0 shadow-md ${palette.classes.glow} transition-all duration-300`}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">@{user.username}</div>
              <div className="text-[10px] text-slate-400 truncate flex items-center gap-1.5">
                <span>
                  {user.role === 'yonetici' ? 'Süper Yönetici' : user.role === 'admin' ? 'Yönetici' : 'Aktif Üye'}
                </span>
                <span className={`px-1 rounded text-[9px] font-semibold ${palette.classes.badge}`}>
                  {palette.turkishName}
                </span>
              </div>
            </div>
            {onOpenNotifications && (
              <button
                onClick={() => {
                  onOpenNotifications();
                  setIsOpenMobile(false);
                }}
                className={`relative p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 ${palette.classes.textHover} border border-slate-700/60 transition shrink-0`}
                title="Bildirimler"
                aria-label="Bildirimler"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotificationsCount > 0 && (
                  <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${palette.classes.bg} ring-2 ring-slate-900`} />
                )}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => handleNav('balance')}
              className={`w-full py-2 px-3 rounded-xl ${palette.classes.bgLight} ${palette.classes.bgLightHover} border ${palette.classes.borderLight} flex items-center justify-between transition group`}
            >
              <div className={`flex items-center gap-1.5 text-xs ${palette.classes.text} font-semibold`}>
                <Wallet className="w-3.5 h-3.5" />
                <span>Kazanç Bakiyesi</span>
              </div>
              <div className={`text-xs font-black ${palette.classes.text} ${palette.classes.textHover}`}>
                {formatCurrency(user.balance)}
              </div>
            </button>

            {(user.advertiserBalance ?? 0) > 0 && (
              <button
                onClick={() => handleNav('create_task')}
                className="w-full py-2 px-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-between transition group"
              >
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
                  <PlusCircle className="w-3.5 h-3.5 text-slate-400" />
                  <span>Görev Ver Bakiyesi</span>
                </div>
                <div className="text-xs font-black text-amber-400 group-hover:text-amber-300">
                  {formatCurrency(user.advertiserBalance || 0)}
                </div>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                isActive
                  ? `${palette.classes.bgLight} ${palette.classes.text} border ${palette.classes.borderLight} shadow-sm ${palette.classes.glow}`
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? palette.classes.text : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {isActive && <ChevronRight className={`w-3.5 h-3.5 ${palette.classes.text} shrink-0`} />}
            </button>
          );
        })}

        {/* Admin Navigation Section (Strictly hidden for normal users) */}
        {isAdminOrYonetici && (
          <div className="pt-3 mt-3 border-t border-slate-800/80">
            <div className="px-3 pb-2 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Yönetim
            </div>
            <button
              onClick={() => handleNav('admin')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-sm shadow-purple-500/10'
                  : 'text-purple-400 hover:text-purple-300 bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/20'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-4 h-4 shrink-0 text-purple-400" />
                <span>Yönetim Paneli</span>
              </div>
              <span className="px-1.5 py-0.5 text-[9px] bg-purple-500/30 text-purple-300 font-bold rounded">
                {user?.role === 'yonetici' ? 'Yönetici' : 'Admin'}
              </span>
            </button>
          </div>
        )}
      </nav>

      {/* Logout Footer Button */}
      <div className="p-3 border-t border-slate-800/80">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 shrink-0 h-screen sticky top-0 z-30">
        {content}
      </aside>

      {/* Mobile Drawer (Hamburger Slide-in from Left) */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsOpenMobile(false)}
          />

          {/* Slide-out Sidebar */}
          <aside className="relative flex flex-col w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-300">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
