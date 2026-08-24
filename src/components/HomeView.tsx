import React from 'react';
import {
  Wallet,
  CheckSquare,
  FileCheck2,
  Share2,
  Users,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import type { User, ActiveTab } from '../types';

interface HomeViewProps {
  user: User;
  setActiveTab: (tab: ActiveTab) => void;
  availableTasksCount: number;
  approvedAccountsCount: number;
  pendingProofsCount: number;
  approvedProofsCount: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  setActiveTab,
  availableTasksCount,
  approvedAccountsCount,
  pendingProofsCount,
  approvedProofsCount,
}) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hoş Geldin, @{user.username}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Görev Yap, Sosyal Medyada Kazanç Sağla
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Instagram, TikTok, YouTube ve diğer platformlardaki görevleri yaparak bakiyeni artır. Kazancın 200 TL'ye ulaştığında anında IBAN'ına çek!
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('tasks')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/25 transition cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Görevleri Gör ({availableTasksCount})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('accounts')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-750 text-slate-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-emerald-400" />
              <span>Hesaplarım</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Bakiye */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Mevcut Bakiye</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400">
            {formatCurrency(user.balance)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Min. Çekim: 200,00 TL</span>
          </div>
        </div>

        {/* Metric 2: Aktif Görevler */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-blue-500/40 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Yapılabilir Görev</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {availableTasksCount} <span className="text-xs font-normal text-slate-400">Adet</span>
          </div>
          <div className="mt-2 text-[11px] text-blue-400 font-medium">
            Hemen tamamla ve kazan
          </div>
        </div>

        {/* Metric 3: Onaylı Hesaplar */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-teal-500/40 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Onaylı Hesap</span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <Share2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-teal-400">
            {approvedAccountsCount} <span className="text-xs font-normal text-slate-400">Platform</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {approvedAccountsCount === 0 ? 'Hesap ekleyip onay bekleyin' : 'Görev yapmaya uygun'}
          </div>
        </div>

        {/* Metric 4: Onaylanan Kanıtlar */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Kanıt Durumu</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {approvedProofsCount}{' '}
            <span className="text-xs font-normal text-slate-400">
              ({pendingProofsCount} Bekleyen)
            </span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400">
            {pendingProofsCount > 0 ? 'İncelemede olan kanıtınız var' : 'Tüm kanıtlar sonuçlandı'}
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setActiveTab('accounts')}
          className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 transition text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition">
              <Share2 className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition" />
          </div>
          <h3 className="font-bold text-white text-sm">Hesaplarım</h3>
          <p className="text-xs text-slate-400 mt-1">
            Instagram, TikTok, YouTube vb. kullanıcı adlarını ekle ve admin onayı al.
          </p>
        </button>

        <button
          onClick={() => setActiveTab('proofs')}
          className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 transition text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 group-hover:scale-105 transition">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition" />
          </div>
          <h3 className="font-bold text-white text-sm">Kanıtlarım</h3>
          <p className="text-xs text-slate-400 mt-1">
            Gönderdiğin görev ekran görüntülerini, onay ve ret durumlarını takip et.
          </p>
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 transition text-left group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-105 transition">
              <Users className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition" />
          </div>
          <h3 className="font-bold text-white text-sm">GörevKazan Ekibi</h3>
          <p className="text-xs text-slate-400 mt-1">
            Ekibe katıl, diğer üyelerle anlık sohbet et ve ipuçlarını paylaş.
          </p>
        </button>
      </div>

      {/* How it works (Nasıl Çalışır?) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" />
          <span>görevKazan Nasıl Çalışır? (4 Kolay Adım)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="relative p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 font-black text-sm flex items-center justify-center mb-3">
              1
            </div>
            <h4 className="font-bold text-white text-xs mb-1">Hesaplarını Tanımla</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Hesaplarım menüsünden kullandığın sosyal medya kullanıcı adını ve profil kanıtını ekle.
            </p>
          </div>

          <div className="relative p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 font-black text-sm flex items-center justify-center mb-3">
              2
            </div>
            <h4 className="font-bold text-white text-xs mb-1">Admin Onayı Al</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Hesabın admin tarafından onaylandıktan sonra o platformun görevleri sana otomatik açılır.
            </p>
          </div>

          <div className="relative p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 font-black text-sm flex items-center justify-center mb-3">
              3
            </div>
            <h4 className="font-bold text-white text-xs mb-1">Görevi Yap & Kanıtla</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Görev linkine git, işlemi tamamla ve ekran görüntünü tek tıkla sisteme yükle.
            </p>
          </div>

          <div className="relative p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 font-black text-sm flex items-center justify-center mb-3">
              4
            </div>
            <h4 className="font-bold text-white text-xs mb-1">200 TL Olunca Çek</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Bakiyen 200 TL'ye ulaştığında dilediğin Türk bankası veya IBAN hesabına çekim talebi ver.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
