import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Building2,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  Clock,
  PlusCircle,
  Wallet,
  ArrowRight,
  ShieldCheck,
  History,
  Send,
} from 'lucide-react';
import { formatCurrency, formatDate, getPlatformInfo } from '../lib/utils';
import { api } from '../lib/api';
import type { User, DepositRequest, SocialPlatform } from '../types';

interface CreateTaskViewProps {
  user: User;
  onUserDataRefresh?: () => void;
}

export const CreateTaskView: React.FC<CreateTaskViewProps> = ({
  user,
  onUserDataRefresh,
}) => {
  // Tabs: 'deposit' (Bakiye Yükle) | 'create_task' (Görev Oluştur)
  const [activeSubTab, setActiveSubTab] = useState<'deposit' | 'create_task'>('deposit');

  // Deposit Form States
  const [depositAmount, setDepositAmount] = useState('50');
  const [submittingDeposit, setSubmittingDeposit] = useState(false);
  const [depositSuccessMsg, setDepositSuccessMsg] = useState<string | null>(null);
  const [depositError, setDepositError] = useState<string | null>(null);
  const [copiedIban, setCopiedIban] = useState(false);

  // User's deposits list
  const [myDeposits, setMyDeposits] = useState<DepositRequest[]>([]);
  const [advertiserBalance, setAdvertiserBalance] = useState(user.advertiserBalance || 0);
  const [loadingDeposits, setLoadingDeposits] = useState(false);

  // Task Creation Form States (Only accessible when advertiserBalance > 0)
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPlatform, setTaskPlatform] = useState<SocialPlatform>('instagram');
  const [taskUrl, setTaskUrl] = useState('');
  const [taskReward, setTaskReward] = useState('5');
  const [taskQuota, setTaskQuota] = useState('20');
  const [taskDescription, setTaskDescription] = useState('');
  const [submittingTask, setSubmittingTask] = useState(false);
  const [taskSuccessMsg, setTaskSuccessMsg] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);

  const receiverName = 'Sefa Emir Kocaoğlu';
  const ibanNumber = 'TR340006701000000240631557';
  const bankName = 'Yapı Kredi';

  const loadDeposits = async () => {
    setLoadingDeposits(true);
    try {
      const res = await api.getMyDeposits();
      setMyDeposits(res.deposits || []);
      setAdvertiserBalance(res.advertiserBalance || 0);
    } catch (err) {
      console.error('Bakiye talepleri yüklenemedi:', err);
    } finally {
      setLoadingDeposits(false);
    }
  };

  useEffect(() => {
    loadDeposits();
  }, []);

  const handleCopyIban = () => {
    navigator.clipboard.writeText(ibanNumber);
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 2500);
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepositError(null);
    setDepositSuccessMsg(null);

    const amountNum = Number(depositAmount);
    if (!amountNum || isNaN(amountNum) || amountNum < 50) {
      setDepositError('Minimum ödeme ve talep tutarı 50 TL\'dir.');
      return;
    }

    setSubmittingDeposit(true);
    try {
      const res = await api.createDepositRequest({ amount: amountNum });
      setDepositSuccessMsg(res.message || 'Ödeme talebiniz oluşturuldu. Durum: Ödeme Onayı Bekliyor.');
      setDepositAmount('50');
      await loadDeposits();
      if (onUserDataRefresh) onUserDataRefresh();
    } catch (err: any) {
      setDepositError(err.message || 'Ödeme talebi oluşturulamadı.');
    } finally {
      setSubmittingDeposit(false);
    }
  };

  const handleCreateTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTaskError(null);
    setTaskSuccessMsg(null);

    const rewardNum = Number(taskReward);
    const quotaNum = Number(taskQuota);
    const totalCost = rewardNum * quotaNum;

    if (totalCost > advertiserBalance) {
      setTaskError(`Yetersiz Görev Ver bakiyesi! Toplam maliyet: ${formatCurrency(totalCost)}, Mevcut bakiyeniz: ${formatCurrency(advertiserBalance)}`);
      return;
    }

    setSubmittingTask(true);
    try {
      const res = await api.createAdvertiserTask({
        title: taskTitle,
        description: taskDescription,
        platform: taskPlatform,
        taskUrl,
        reward: rewardNum,
        quotaLimit: quotaNum,
      });

      setTaskSuccessMsg(res.message || 'Göreviniz başarıyla yayınlandı!');
      setTaskTitle('');
      setTaskUrl('');
      setTaskDescription('');
      setAdvertiserBalance(res.remainingAdvertiserBalance);
      if (onUserDataRefresh) onUserDataRefresh();
    } catch (err: any) {
      setTaskError(err.message || 'Görev yayınlanamadı.');
    } finally {
      setSubmittingTask(false);
    }
  };

  const platforms: { id: SocialPlatform; label: string }[] = [
    { id: 'instagram', label: 'Instagram' },
    { id: 'tiktok', label: 'TikTok' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'google', label: 'Google Harita / Yorum' },
    { id: 'twitter', label: 'Twitter (X)' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner with Balance Information */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/50 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-semibold">
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Görev Ver & Bakiye Yükleme</span>
            </div>
            <h1 className="text-2xl font-black text-white">Görev Ver & Bakiye Yükle</h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Hesabınıza havale ile bakiye yükleyerek görev oluşturabilir ve topluluğa görev verebilirsiniz.
            </p>
          </div>

          {/* Advertiser Balance Display Box */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-teal-500/30 flex items-center gap-4 shrink-0 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Görev Ver Bakiyesi
              </div>
              <div className="text-xl font-black text-teal-400">
                {formatCurrency(advertiserBalance)}
              </div>
              <div className="text-[10px] text-slate-500">
                (Kullanıcı Kazanç Bakiyesinden Ayrıdır)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tab Navigation */}
      <div className="flex items-center gap-3 border-b border-slate-800/80 pb-3">
        <button
          onClick={() => setActiveSubTab('deposit')}
          className={`py-2.5 px-5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer ${
            activeSubTab === 'deposit'
              ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Bakiye Yükle (Havale / EFT)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('create_task')}
          className={`py-2.5 px-5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer ${
            activeSubTab === 'create_task'
              ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Görev Siparişi Oluştur</span>
          {advertiserBalance > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black">
              Aktif
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: BAKIYE YÜKLE */}
      {activeSubTab === 'deposit' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bank Payment Information Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-teal-400" />
                  <span>Bakiye Yükle</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Aşağıdaki banka hesabına havale/EFT yaptıktan sonra ödeme talebinizi iletiniz.
                </p>
              </div>

              {/* Exact Bank Details */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-850">
                  <span className="text-xs font-semibold text-slate-400">Alıcı:</span>
                  <span className="text-sm font-bold text-white tracking-wide">{receiverName}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-850">
                  <span className="text-xs font-semibold text-slate-400">Banka:</span>
                  <span className="text-sm font-bold text-white">{bankName}</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-850">
                  <span className="text-xs font-semibold text-slate-400">Ödeme Yöntemi:</span>
                  <span className="text-xs font-bold text-teal-400 px-2.5 py-1 rounded-lg bg-teal-500/10 border border-teal-500/20">
                    Banka Havalesi
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div>
                    <div className="text-xs font-semibold text-slate-400 mb-1">IBAN:</div>
                    <div className="text-xs sm:text-sm font-mono font-bold text-teal-300 break-all select-all">
                      {ibanNumber}
                    </div>
                  </div>
                  <button
                    onClick={handleCopyIban}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition shrink-0 cursor-pointer"
                  >
                    {copiedIban ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>IBAN Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Payment Request Submission Form */}
              <form onSubmit={handleDepositSubmit} className="space-y-4 pt-2">
                {depositSuccessMsg && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                    <div>
                      <div className="font-bold">{depositSuccessMsg}</div>
                      <div className="text-[11px] text-emerald-400/80 mt-0.5">
                        Yöneticilerimiz ödemenizi kontrol ettikten sonra Görev Ver bakiyenizi onaylayacaktır.
                      </div>
                    </div>
                  </div>
                )}

                {depositError && (
                  <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{depositError}</span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-white">
                      Yüklemek İstediğiniz Tutar (TL) *
                    </label>
                    <span className="text-[11px] font-bold text-amber-400">
                      Minimum ödeme tutarı: 50 TL
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="50"
                      step="1"
                      required
                      placeholder="50"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-sm font-bold text-white placeholder:text-slate-600"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      TL
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    50 TL'den düşük tutarlarda talep oluşturulamaz.
                  </p>
                </div>

                {/* Quick Amount Buttons */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {['50', '100', '250', '500', '1000'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        depositAmount === amt
                          ? 'bg-teal-500/20 text-teal-400 border border-teal-500/40'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      +{amt} TL
                    </button>
                  ))}
                </div>

                {/* Submit button */}
                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submittingDeposit || Number(depositAmount) < 50}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-500 hover:from-teal-400 hover:to-emerald-400 text-white font-black text-xs sm:text-sm shadow-xl shadow-teal-500/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {submittingDeposit
                        ? 'Talep İletiliyor...'
                        : 'Banka Havalesi ile Minimum 50 TL Altına Talep Gönder'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Info & Recent Deposits Card */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                <span>Bakiye Yükleme Kuralları</span>
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                  <span>Havale açıklama kısmına kullanıcı adınızı (@{user.username}) yazmayı unutmayınız.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                  <span>Ödeme yapıldıktan sonra talep <strong>"Ödeme Onayı Bekliyor"</strong> durumunda kalır.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                  <span>Admin ödemeyi teyit ettikten sonra tutar <strong>Görev Ver bakiyenize</strong> eklenir.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                  <span>Yalnızca onaylanmış Görev Ver bakiyesi ile görev yayınlanabilir.</span>
                </li>
              </ul>
            </div>

            {/* My Recent Deposits */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-teal-400" />
                  <span>Yükleme Taleplerim</span>
                </h3>
                <span className="text-[10px] text-slate-500">
                  Toplam: {myDeposits.length}
                </span>
              </div>

              {loadingDeposits ? (
                <div className="py-6 text-center text-xs text-slate-500">Yükleniyor...</div>
              ) : myDeposits.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Henüz bakiye yükleme talebiniz bulunmuyor.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {myDeposits.map((dep) => (
                    <div
                      key={dep.id}
                      className="p-3 rounded-2xl bg-slate-950 border border-slate-850 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">{formatCurrency(dep.amount)}</div>
                        <div className="text-[10px] text-slate-400">{formatDate(dep.createdAt)}</div>
                      </div>
                      <div className="text-right">
                        {dep.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold">
                            <Clock className="w-3 h-3" />
                            <span>Ödeme Onayı Bekliyor</span>
                          </span>
                        )}
                        {dep.status === 'approved' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Onaylandı</span>
                          </span>
                        )}
                        {dep.status === 'rejected' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] font-bold">
                            <AlertCircle className="w-3 h-3" />
                            <span>Reddedildi</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GÖREV SİPARİŞİ OLUŞTUR (SADECE GÖREV VER BAKİYESİ İLE) */}
      {activeSubTab === 'create_task' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-white">Görev Siparişi Yayınla</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Onaylanmış Görev Ver bakiyeniz ile topluluğa görev oluşturun.
                  </p>
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-bold">
                  Mevcut Görev Bakiye: {formatCurrency(advertiserBalance)}
                </div>
              </div>

              {/* Check if user has enough advertiser balance */}
              {advertiserBalance <= 0 ? (
                <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Görev Ver Bakiyeniz Yetersiz</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                      Görev oluşturabilmek için önce banka havalesi ile bakiye yüklemeniz ve yöneticinin ödemenizi onaylaması gerekmektedir.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSubTab('deposit')}
                    className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-bold text-xs shadow-lg shadow-teal-500/20 transition cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Hemen Bakiye Yükle (Min 50 TL)</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateTaskSubmit} className="space-y-4">
                  {taskSuccessMsg && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span>{taskSuccessMsg}</span>
                    </div>
                  )}

                  {taskError && (
                    <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{taskError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Görev Başlığı *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Örn: Instagram Gönderisini Beğen & Kaydet veya Google Yorumu"
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-xs text-white placeholder:text-slate-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white mb-1.5">
                        Platform *
                      </label>
                      <select
                        value={taskPlatform}
                        onChange={(e) => setTaskPlatform(e.target.value as SocialPlatform)}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-xs text-white capitalize"
                      >
                        {platforms.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white mb-1.5">
                        Hedef Bağlantı (URL) *
                      </label>
                      <input
                        type="url"
                        required
                        placeholder="https://instagram.com/p/... veya https://maps.app.goo.gl/..."
                        value={taskUrl}
                        onChange={(e) => setTaskUrl(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-xs text-white placeholder:text-slate-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white mb-1.5">
                        Kullanıcı Başı Ödül (TL) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        required
                        value={taskReward}
                        onChange={(e) => setTaskReward(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white mb-1.5">
                        Kota / Hedef Katılımcı Adedi *
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={taskQuota}
                        onChange={(e) => setTaskQuota(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Görev Açıklaması ve Yapılacak Adımlar
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Kullanıcıların yapması gereken işlemler (örn: gönderiyi kaydet, 3 kişiyi etiketle ve ekran görüntüsü al)"
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-teal-500 rounded-xl text-xs text-white placeholder:text-slate-600"
                    />
                  </div>

                  {/* Cost Summary Box */}
                  <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold">Toplam Sipariş Maliyeti:</div>
                      <div className="text-base font-black text-teal-400">
                        {formatCurrency(Number(taskReward || 0) * Number(taskQuota || 0))}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400 font-semibold">Kalan Görev Bakiyeniz:</div>
                      <div className="text-sm font-bold text-white">
                        {formatCurrency(
                          Math.max(0, advertiserBalance - Number(taskReward || 0) * Number(taskQuota || 0))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submittingTask || Number(taskReward || 0) * Number(taskQuota || 0) > advertiserBalance}
                      className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-bold text-xs sm:text-sm shadow-lg shadow-teal-500/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{submittingTask ? 'Görev Yayınlanıyor...' : 'Görevi Hemen Yayınla'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                <span>Görev Yayınlama Hakkında</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Yayınladığınız görevler anında tüm görevKazan kullanıcılarına açılır. Kullanıcılar görevi yerine getirip kanıt gönderdiğinde, yöneticiler kanıtı inceleyip onaylar.
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                💡 Kota dolduğunda görev otomatik olarak tamamlanır ve yayından kaldırılır.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
