import React, { useState } from 'react';
import {
  Home,
  CheckSquare,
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
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { formatCurrency } from '../lib/utils';
import type { User, ActiveTab } from '../types';

interface NavbarProps {
  user: User | null;
  activeTab: ActiveTab | 'admin';
  setActiveTab: (tab: ActiveTab | 'admin') => void;
  onLogout: () => void;
  unreadTicketsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'tasks', label: 'Görevler', icon: CheckSquare },
    { id: 'proofs', label: 'Kanıtlarım', icon: FileCheck2 },
    { id: 'accounts', label: 'Hesaplarım', icon: Share2 },
    { id: 'team', label: 'Ekiplerim', icon: Users },
    { id: 'balance', label: 'Bakiye', icon: Wallet },
    { id: 'withdraw', label: 'Çekim', icon: ArrowDownCircle },
    { id: 'profile', label: 'Profil', icon: UserIcon },
    { id: 'support', label: 'Destek', icon: HelpCircle },
  ];

  const isAdminOrYonetici = user && (user.role === 'admin' || user.role === 'yonetici');

  const handleNavClick = (tab: ActiveTab | 'admin') => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-left focus:outline-none"
            aria-label="Ana Sayfa"
          >
            <BrandLogo size="md" />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}

            {/* Admin Panel Link (Strictly hidden for normal users) */}
            {isAdminOrYonetici && (
              <button
                onClick={() => handleNavClick('admin')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all duration-150 ${
                  activeTab === 'admin'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                    : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20'
                }`}
              >
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Admin Paneli</span>
                {user.role === 'yonetici' && (
                  <span className="px-1.5 py-0.2 text-[10px] bg-amber-400 text-slate-950 font-bold rounded">
                    Yönetici
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* User Info / Balance & Logout */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => handleNavClick('balance')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-emerald-500/30 hover:border-emerald-500/60 transition group text-left"
                >
                  <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Bakiye</div>
                    <div className="text-xs sm:text-sm font-bold text-emerald-400 group-hover:text-emerald-300">
                      {formatCurrency(user.balance)}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                  <button
                    onClick={() => handleNavClick('profile')}
                    className="flex items-center gap-2 text-left p-1.5 rounded-xl hover:bg-slate-900 transition"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center font-bold text-white text-xs">
                      {user.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="hidden md:block">
                      <div className="text-xs font-semibold text-white max-w-[100px] truncate">{user.username}</div>
                      <div className="text-[10px] text-slate-400 capitalize">{user.role === 'yonetici' ? 'Yönetici' : user.role === 'admin' ? 'Admin' : 'Üye'}</div>
                    </div>
                  </button>

                  <button
                    onClick={onLogout}
                    title="Çıkış Yap"
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition"
                    aria-label="Çıkış Yap"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : null}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            {user && (
              <button
                onClick={() => handleNavClick('balance')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-emerald-500/30 text-emerald-400 text-xs font-bold"
              >
                <Wallet className="w-3.5 h-3.5" />
                {formatCurrency(user.balance)}
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Menüyü Aç"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1 shadow-2xl">
          {user && (
            <div className="px-3 py-2.5 mb-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs">
                  {user.username.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">@{user.username}</div>
                  <div className="text-[10px] text-slate-400">{user.email}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Bakiye</div>
                <div className="text-xs font-bold text-emerald-400">{formatCurrency(user.balance)}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {isAdminOrYonetici && (
            <div className="pt-2">
              <button
                onClick={() => handleNavClick('admin')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeTab === 'admin'
                    ? 'bg-amber-500/25 text-amber-300 border border-amber-500/50'
                    : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>Admin Paneli</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold">
                  {user.role === 'yonetici' ? 'Yönetici' : 'Admin'}
                </span>
              </button>
            </div>
          )}

          {user && (
            <div className="pt-3 border-t border-slate-800">
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition"
              >
                <LogOut className="w-4 h-4" />
                Güvenli Çıkış Yap
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
