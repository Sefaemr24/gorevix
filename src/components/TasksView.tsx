import React, { useState } from 'react';
import {
  ExternalLink,
  Upload,
  AlertCircle,
  CheckCircle2,
  Share2,
  X,
  Sparkles,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { formatCurrency, getPlatformInfo, fileToBase64 } from '../lib/utils';
import { api } from '../lib/api';
import type { Task, SocialPlatform, ActiveTab } from '../types';

interface TasksViewProps {
  tasks: Task[];
  approvedPlatforms: string[];
  onTaskSubmitted: () => void;
  setActiveTab: (tab: ActiveTab) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  approvedPlatforms,
  onTaskSubmitted,
  setActiveTab,
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningPlatform, setWarningPlatform] = useState<string>('');

  // Proof submission state
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [proofNote, setProofNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const platforms: { id: string; label: string }[] = [
    { id: 'all', label: 'Tüm Görevler' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'tiktok', label: 'TikTok' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'google', label: 'Google' },
    { id: 'twitter', label: 'Twitter (X)' },
  ];

  const filteredTasks = tasks.filter((t) => {
    if (selectedPlatform === 'all') return true;
    return t.platform === selectedPlatform;
  });

  const handleStartTask = (task: Task) => {
    // Check if user has an approved account for this platform
    const hasApproved = approvedPlatforms.includes(task.platform);

    if (!hasApproved) {
      setWarningPlatform(task.platform);
      setShowWarningModal(true);
      return;
    }

    setActiveTask(task);
    setProofImage(null);
    setProofNote('');
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      setProofImage(base64);
      setSubmitError(null);
    } catch {
      setSubmitError('Resim yüklenirken bir hata oluştu. Lütfen başka bir dosya deneyiniz.');
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask || !proofImage) {
      setSubmitError('Lütfen görevi yaptığınızı kanıtlayan ekran görüntüsünü yükleyiniz.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await api.submitTaskProof(activeTask.id, {
        proofImage,
        proofNote,
      });

      setSubmitSuccess(res.message);
      setTimeout(() => {
        setActiveTask(null);
        onTaskSubmitted();
      }, 900);
    } catch (err: any) {
      setSubmitError(err.message || 'Kanıt gönderilirken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-400" />
            <span>Aktif Görevler</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Sosyal medya hesaplarınla görevleri tamamla, ekran görüntünü yükle ve ödülünü kazan.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl w-fit">
          <Filter className="w-3.5 h-3.5 text-emerald-400" />
          <span>Toplam {filteredTasks.length} aktif görev listeleniyor</span>
        </div>
      </div>

      {/* Platform Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {platforms.map((p) => {
          const isSelected = selectedPlatform === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPlatform(p.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-850 border border-slate-800'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Task Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-16 px-4 bg-slate-900/40 border border-slate-800 rounded-3xl">
          <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">Şu An Bu Kategoride Aktif Görev Yok</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Yeni görevler düzenli olarak eklenmektedir. Diğer platformları inceleyebilir veya daha sonra tekrar kontrol edebilirsiniz.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const pInfo = getPlatformInfo(task.platform);
            const isPlatformApproved = approvedPlatforms.includes(task.platform);
            const quotaRemaining = Math.max(0, task.quotaLimit - task.quotaUsed);
            const quotaPercent = Math.min(100, Math.round((task.quotaUsed / task.quotaLimit) * 100));

            return (
              <div
                key={task.id}
                className="flex flex-col justify-between rounded-3xl bg-slate-900/90 border border-slate-800 p-5 hover:border-slate-700 transition shadow-lg relative group"
              >
                <div>
                  {/* Top Bar: Platform badge & Reward */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${pInfo.bgColor} ${pInfo.color} ${pInfo.borderColor}`}
                    >
                      {pInfo.label}
                    </span>

                    <div className="text-right">
                      <span className="text-base font-black text-emerald-400">
                        +{formatCurrency(task.reward)}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-bold text-white text-sm line-clamp-2 mb-2 leading-snug group-hover:text-emerald-300 transition">
                    {task.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-4">
                    {task.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/80">
                  {/* Quota Progress */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span>Kalan Kontenjan</span>
                      <span className="font-semibold text-slate-300">
                        {quotaRemaining} / {task.quotaLimit}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Task Action Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={task.taskUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-750 transition shrink-0"
                      title="Görev Linkini Aç"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>

                    <button
                      onClick={() => handleStartTask(task)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        isPlatformApproved
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-md shadow-emerald-500/20'
                          : 'bg-slate-800 hover:bg-slate-750 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      <span>Görevi Yap</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* WARNING MODAL: When user doesn't have an approved account for the platform */}
      {showWarningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-3xl p-6 shadow-2xl shadow-slate-950/80">
            <button
              onClick={() => setShowWarningModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 text-amber-400 mb-4">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl">
                <AlertCircle className="w-8 h-8 text-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Hesap Onayı Gereklidir</h3>
                <span className="text-xs text-amber-400 capitalize font-semibold">
                  {warningPlatform} Platformu
                </span>
              </div>
            </div>

            {/* Exact required warning text */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl mb-5">
              <p className="text-xs sm:text-sm text-amber-200 font-medium leading-relaxed">
                Bu görevi yapmak için önce Hesaplarım bölümünden sosyal medya hesabınızı ekleyip admin onayını beklemelisiniz.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowWarningModal(false)}
                className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold rounded-xl text-xs transition"
              >
                Vazgeç
              </button>
              <button
                onClick={() => {
                  setShowWarningModal(false);
                  setActiveTab('accounts');
                }}
                className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Hesaplarıma Git</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TASK PROOF SUBMISSION MODAL */}
      {activeTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl my-8">
            <button
              onClick={() => setActiveTask(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span
                className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${getPlatformInfo(activeTask.platform).bgColor} ${getPlatformInfo(activeTask.platform).color} ${getPlatformInfo(activeTask.platform).borderColor}`}
              >
                {getPlatformInfo(activeTask.platform).label}
              </span>
              <span className="text-xs font-bold text-emerald-400">
                +{formatCurrency(activeTask.reward)}
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-white mb-2">
              {activeTask.title}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              {activeTask.description}
            </p>

            {/* Task Link Action Banner */}
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3 mb-5">
              <div className="text-xs text-slate-300">
                <div className="font-semibold text-white">Adım 1: Görevi Gerçekleştirin</div>
                <div className="text-[11px] text-slate-400">Hedef sayfayı açıp görevi tamamlayın</div>
              </div>
              <a
                href={activeTask.taskUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/20 shrink-0"
              >
                <span>Görev Sayfası</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {submitError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {submitSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmitProof} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Adım 2: Kanıt Ekran Görüntüsü Yükleyin *
                </label>
                <div className="relative border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 text-center bg-slate-950/50 transition">
                  {proofImage ? (
                    <div className="space-y-2">
                      <img
                        src={proofImage}
                        alt="Yüklenen kanıt"
                        className="max-h-40 mx-auto rounded-lg border border-slate-800 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setProofImage(null)}
                        className="text-xs text-red-400 hover:text-red-300 font-medium"
                      >
                        Resmi Değiştir
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block py-4">
                      <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                      <span className="text-xs font-semibold text-emerald-400 block">
                        Ekran Görüntüsü Seç veya Sürükle
                      </span>
                      <span className="text-[11px] text-slate-500 mt-1 block">
                        PNG, JPG, JPEG (Maks. 10MB)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Ek Açıklama / Not (Opsiyonel)
                </label>
                <textarea
                  rows={2}
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="Gerekirse kullanıcı adınız veya işlem detayını buraya ekleyebilirsiniz..."
                  className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTask(null)}
                  className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold rounded-xl text-xs transition"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting || !proofImage}
                  className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Kanıtı Gönder</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
