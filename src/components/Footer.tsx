import React from 'react';
import { BrandLogo } from './BrandLogo';
import { ShieldCheck, Zap, Lock, Headphones } from 'lucide-react';
import type { ActiveTab } from '../types';

interface FooterProps {
  onNavigate?: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/90 text-slate-400 text-xs py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="inline-block">
              <BrandLogo size="sm" />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Türkiye'nin en güvenilir sosyal medya görev ve ek kazanç platformu. Görevleri tamamlayın, kanıtınızı yükleyin, anında kazanın.
            </p>
            <div className="text-[11px] text-slate-400">
              © 2026 görevKazan. Tüm hakları saklıdır.
            </div>
          </div>

          {/* Col 2: Hizmetler & Sayfalar */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Hızlı Erişim
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate?.('tasks')}
                  className="hover:text-emerald-400 transition"
                >
                  Aktif Görevler
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('accounts')}
                  className="hover:text-emerald-400 transition"
                >
                  Sosyal Medya Hesaplarım
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('proofs')}
                  className="hover:text-emerald-400 transition"
                >
                  Görev Kanıtlarım
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('team')}
                  className="hover:text-emerald-400 transition"
                >
                  GörevKazan Ekibi
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('withdraw')}
                  className="hover:text-emerald-400 transition"
                >
                  Bakiye Çekimi (Min 200 TL)
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Güvenceler */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Platform Güvencesi
            </h4>
            <div className="space-y-2 text-[11px]">
              <div className="flex items-center gap-2 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Manuel & Hızlı Görev Onayı</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>200 TL ve Üzeri Kesintisiz Çekim</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Lock className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Şifreli & Güvenli Veri Saklama</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Headphones className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Birebir Destek Ekibi</span>
              </div>
            </div>
          </div>

          {/* Col 4: Bilgilendirme */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Sosyal Platformlar
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-400 mb-2">
              Instagram, TikTok, YouTube, Google, Facebook ve Twitter platformlarında gerçek görevler ile kazanın.
            </p>
            <div className="inline-block px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-emerald-400 font-medium">
              ✓ Minimum Çekim Tutarı: 200,00 TL
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
