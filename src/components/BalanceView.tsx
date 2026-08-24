import React, { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
  Clock,
  CheckCircle2,
  Calendar,
  Sparkles,
  Shield,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { api } from '../lib/api';
import type { User, BalanceLog, WithdrawalRequest, ActiveTab } from '../types';

interface BalanceViewProps {
  user: User;
  setActiveTab: (tab: ActiveTab) => void;
}

export const BalanceView: React.FC<BalanceViewProps> = ({ user, setActiveTab }) => {
  const [balanceLogs, setBalanceLogs] = useState<BalanceLog[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [totalEarned, setTotalEarned] = useState<number>(0);
  const [approvedCount, setApprovedCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await api.getBalanceSummary();
        setBalanceLogs(data.balanceLogs);
        setWithdrawals(data.withdrawals);
        setTotalEarned(data.totalEarnedFromTasks);
        setApprovedCount(data.approvedTaskCount);
      } catch (err) {
        console.error('Failed to load balance summary:', err);
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Wallet className="w-6 h-6 text-emerald-400" />
            <span>Bakiye ve Kazançlarım</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Toplam kazancınızı, bakiyenizi ve geçmiş hesap hareketlerinizi görüntüleyin.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('withdraw')}
          className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 transition cursor-pointer"
        >
          <ArrowDownCircle className="w-4 h-4" />
          <span>Para Çekimi Yap (Min 200 TL)</span>
        </button>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Card 1: Mevcut Bakiye */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-emerald-950/30 border border-emerald-500/30 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Çekilebilir Bakiye</span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">
            {formatCurrency(user.balance)}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            {user.balance >= 200 ? (
              <span className="text-emerald-300 font-semibold">✓ Çekim limitine ulaştınız.</span>
            ) : (
              <span>Minimum çekim tutarı 200,00 TL'dir.</span>
            )}
          </p>
        </div>

        {/* Card 2: Görev Kazancı */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Görevlerden Kazanılan</span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {formatCurrency(totalEarned)}
          </div>
          <p className="text-[11px] text-teal-400 mt-2">
            {approvedCount} onaylanmış görev ödülü
          </p>
        </div>

        {/* Card 3: Çekim Özeti */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Toplam Çekim Talebi</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <ArrowDownCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {withdrawals.length} <span className="text-xs font-normal text-slate-400">İşlem</span>
          </div>
          <p className="text-[11px] text-blue-400 mt-2">
            IBAN transfer talepleri
          </p>
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span>Hesap Hareketleri ve Bakiye Kayıtları</span>
        </h2>

        {balanceLogs.length === 0 && withdrawals.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            Henüz herhangi bir bakiye yükleme veya çekim hareketi bulunmuyor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-3">Tarih</th>
                  <th className="py-3 px-3">İşlem Türü</th>
                  <th className="py-3 px-3">Açıklama</th>
                  <th className="py-3 px-3 text-right">Tutar</th>
                  <th className="py-3 px-3 text-right">Yeni Bakiye</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {balanceLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-850/50 transition">
                    <td className="py-3 px-3 text-slate-300">{formatDate(log.createdAt)}</td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <ArrowUpCircle className="w-3.5 h-3.5" />
                        Bakiye Yükleme
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-400">{log.description}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">
                      +{formatCurrency(log.amountAdded)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white">
                      {formatCurrency(log.newBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
