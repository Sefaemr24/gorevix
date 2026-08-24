import React, { useState, useEffect } from 'react';
import {
  ArrowDownCircle,
  Building,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { api } from '../lib/api';
import type { User, WithdrawalRequest } from '../types';

interface WithdrawViewProps {
  user: User;
  onWithdrawalSubmitted: () => void;
}

export const WithdrawView: React.FC<WithdrawViewProps> = ({ user, onWithdrawalSubmitted }) => {
  const [amount, setAmount] = useState<string>('200');
  const [iban, setIban] = useState<string>('TR');
  const [fullName, setFullName] = useState<string>(user.fullName || '');
  const [bankName, setBankName] = useState<string>('Ziraat Bankası');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);

  const popularBanks = [
    'Ziraat Bankası',
    'Garanti BBVA',
    'İş Bankası',
    'Yapı Kredi',
    'Akbank',
    'QNB Finansbank',
    'Vakıfbank',
    'Halkbank',
    'Enpara',
    'Papara',
    'Diğer Banka',
  ];

  const fetchWithdrawals = async () => {
    try {
      const res = await api.getMyWithdrawals();
      setWithdrawals(res.withdrawals);
    } catch (err) {
      console.error('Failed to fetch withdrawals:', err);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 200) {
      setErrorMsg('Minimum para çekim tutarı 200 TL\'dir.');
      return;
    }

    if (user.balance < numAmount) {
      setErrorMsg(`Yetersiz bakiye. Mevcut bakiyeniz: ${formatCurrency(user.balance)}`);
      return;
    }

    if (!iban.trim() || !fullName.trim() || !bankName.trim()) {
      setErrorMsg('Lütfen tüm çekim alanlarını eksiksiz doldurunuz.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createWithdrawal({
        amount: numAmount,
        iban,
        fullName,
        bankName,
      });

      setSuccessMsg(res.message);
      fetchWithdrawals();
      onWithdrawalSubmitted();
    } catch (err: any) {
      setErrorMsg(err.message || 'Çekim talebi oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <ArrowDownCircle className="w-6 h-6 text-emerald-400" />
          <span>Bakiye Çekimi</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Bakiyeniz 200 TL'ye ulaştığında dilediğiniz banka hesabına veya IBAN adresine çekim yapabilirsiniz.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Withdrawal Form */}
        <div className="lg:col-span-2 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <span className="text-xs text-slate-400 font-medium">Kullanılabilir Bakiye</span>
              <div className="text-xl font-bold text-emerald-400">{formatCurrency(user.balance)}</div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
              Min. Çekim: 200,00 TL
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleWithdraw} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                Çekilecek Tutar (TL) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="200"
                  step="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl text-sm font-bold text-white placeholder-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setAmount(Math.floor(user.balance).toString())}
                  className="absolute right-2 top-2 px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] font-semibold text-emerald-400 hover:bg-slate-700 transition"
                >
                  Tümü
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                Hesap Sahibi Adı Soyadı *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ad Soyad"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                Banka Adı *
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white"
              >
                {popularBanks.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                IBAN Numarası *
              </label>
              <input
                type="text"
                required
                value={iban}
                onChange={(e) => setIban(e.target.value)}
                placeholder="TR00 0000 0000 0000 0000 0000 00"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs font-mono text-white placeholder-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || user.balance < 200}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? 'İşlem Yapılıyor...'
                : user.balance < 200
                ? 'Yetersiz Bakiye (Min. 200 TL)'
                : 'Çekim Talebi Oluştur'}
            </button>
          </form>
        </div>

        {/* Right Col: Info & Rules */}
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Çekim Kuralları</span>
            </h3>
            <ul className="text-xs text-slate-400 space-y-2 leading-relaxed">
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>Minimum çekim tutarı <strong>200 TL</strong>'dir.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>Banka hesabı ile üyelik ad soyadının eşleşmesi tavsiye edilir.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>Talepler yönetici ekibimizce incelenerek en kısa sürede transfer edilir.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Withdrawal Requests History */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span>Geçmiş Çekim Talepleriniz</span>
        </h2>

        {withdrawals.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            Henüz bir çekim talebi oluşturmadınız.
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawals.map((w) => (
              <div
                key={w.id}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base font-bold text-emerald-400">
                      {formatCurrency(w.amount)}
                    </span>
                    <span className="text-xs text-slate-300">({w.bankName})</span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">{w.iban}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Talep Tarihi: {formatDate(w.createdAt)}
                  </div>
                  {w.rejectionReason && (
                    <div className="text-xs text-red-300 mt-1">
                      <strong>Ret Nedeni:</strong> {w.rejectionReason} (Tutar bakiyenize iade edildi)
                    </div>
                  )}
                </div>

                <div>
                  {w.status === 'pending' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      İşlemde (Bekliyor)
                    </span>
                  )}
                  {w.status === 'completed' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Ödeme Yapıldı
                    </span>
                  )}
                  {w.status === 'rejected' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 border border-red-500/30 text-red-300">
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                      Reddedildi (İade)
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
