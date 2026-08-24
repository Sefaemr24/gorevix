import React from 'react';
import { ShieldAlert, Clock, AlertTriangle, X } from 'lucide-react';
import { formatDate } from '../lib/utils';

interface BanNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  banReason?: string;
  banExpiresAt?: string | null;
}

export const BanNoticeModal: React.FC<BanNoticeModalProps> = ({
  isOpen,
  onClose,
  banReason,
  banExpiresAt,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-red-500/40 rounded-2xl p-6 shadow-2xl shadow-red-950/50 text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 text-red-400 mb-4">
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-red-400">Hesabınız Banlandı</h2>
            <p className="text-xs text-slate-400">Platform kuralları ihlali nedeniyle erişim durduruldu</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-3.5 bg-red-950/30 border border-red-900/50 rounded-xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-red-300 uppercase tracking-wider mb-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Ban Sebebi
            </div>
            <p className="text-sm text-slate-200 font-medium">
              {banReason || 'Yönetici tarafından sistem ve görev kurallarına uyulmadığı gerekçesiyle hesabınız askıya alınmıştır.'}
            </p>
          </div>

          <div className="p-3.5 bg-slate-800/60 border border-slate-700/60 rounded-xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Süre Durumu
            </div>
            {banExpiresAt ? (
              <p className="text-sm text-amber-300 font-medium">
                Ban Bitiş Tarihi: {formatDate(banExpiresAt)}
              </p>
            ) : (
              <p className="text-sm text-red-400 font-medium">
                Süresiz Ban (Kalıcı Olarak Askıya Alındı)
              </p>
            )}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed text-center">
            Haksız bir işlem yapıldığını düşünüyorsanız destek ekibimiz ile iletişime geçebilirsiniz.
          </p>

          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition border border-slate-700"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
