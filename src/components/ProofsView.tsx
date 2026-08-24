import React, { useState } from 'react';
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Eye,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDate, getPlatformInfo } from '../lib/utils';
import { ImagePreviewModal } from './ImagePreviewModal';
import type { TaskSubmission } from '../types';

interface ProofsViewProps {
  submissions: TaskSubmission[];
}

export const ProofsView: React.FC<ProofsViewProps> = ({ submissions }) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const pendingSubmissions = submissions.filter((s) => s.status === 'pending');
  const approvedSubmissions = submissions.filter((s) => s.status === 'approved');
  const rejectedSubmissions = submissions.filter((s) => s.status === 'rejected');

  const getActiveList = () => {
    switch (activeTab) {
      case 'pending':
        return pendingSubmissions;
      case 'approved':
        return approvedSubmissions;
      case 'rejected':
        return rejectedSubmissions;
    }
  };

  const list = getActiveList();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <FileCheck2 className="w-6 h-6 text-emerald-400" />
          <span>Görev Kanıtlarım</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Gönderdiğiniz tüm görev başvurularının güncel durumunu, onay ve red detaylarını buradan takip edin.
        </p>
      </div>

      {/* Categorized Tabs: Bekleyen, Onaylanan, Reddedilen */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900/80 border border-slate-800 rounded-2xl max-w-lg">
        <button
          onClick={() => setActiveTab('pending')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'pending'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Bekleyen ({pendingSubmissions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('approved')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'approved'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Onaylanan ({approvedSubmissions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('rejected')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'rejected'
              ? 'bg-red-500/20 text-red-300 border border-red-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <XCircle className="w-4 h-4 text-red-400" />
          <span>Reddedilen ({rejectedSubmissions.length})</span>
        </button>
      </div>

      {/* Submissions List */}
      {list.length === 0 ? (
        <div className="text-center py-16 px-4 bg-slate-900/40 border border-slate-800 rounded-3xl">
          <FileCheck2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">
            {activeTab === 'pending'
              ? 'Bekleyen Görev Kanıtınız Yok'
              : activeTab === 'approved'
              ? 'Henüz Onaylanmış Görev Kanıtınız Yok'
              : 'Reddedilen Görev Kanıtınız Bulunmuyor'}
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            {activeTab === 'pending'
              ? 'Görevler sekmesinden yeni görevler yaparak kanıt gönderebilirsiniz.'
              : 'İncelenen görevleriniz burada listelenir.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((sub) => {
            const pInfo = getPlatformInfo(sub.platform);

            return (
              <div
                key={sub.id}
                className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 shadow-lg flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Top line: Platform & Status */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${pInfo.bgColor} ${pInfo.color} ${pInfo.borderColor}`}
                    >
                      {pInfo.label}
                    </span>

                    {sub.status === 'pending' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300">
                        <Clock className="w-3 h-3 text-amber-400" />
                        İnceleniyor (Bekliyor)
                      </span>
                    )}

                    {sub.status === 'approved' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        Onaylandı & Bakiye Yüklendi
                      </span>
                    )}

                    {sub.status === 'rejected' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/10 border border-red-500/30 text-red-300">
                        <XCircle className="w-3 h-3 text-red-400" />
                        Reddedildi
                      </span>
                    )}
                  </div>

                  {/* Task Name & Reward */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-white text-sm leading-snug">
                      {sub.taskTitle}
                    </h3>
                    <span className="text-base font-black text-emerald-400 shrink-0">
                      +{formatCurrency(sub.reward)}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mb-3">
                    <span>Gönderim Tarihi:</span>
                    <span className="text-slate-300 font-medium">{formatDate(sub.createdAt)}</span>
                  </div>

                  {/* If rejected, show rejection reason */}
                  {sub.status === 'rejected' && (
                    <div className="p-3 rounded-2xl bg-red-950/40 border border-red-900/60 text-xs text-red-200 mb-3 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-red-300 uppercase text-[10px] tracking-wider">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Red Sebebi
                      </div>
                      <p className="text-xs text-slate-200">
                        {sub.rejectionReason || 'Görev koşulları eksik veya hatalı yerine getirildi.'}
                      </p>
                    </div>
                  )}

                  {sub.proofNote && (
                    <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 mb-3">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">Notunuz:</span>
                      {sub.proofNote}
                    </div>
                  )}
                </div>

                {/* Bottom Actions: Screenshot preview and Task link */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => setPreviewImage(sub.proofImage)}
                    className="flex items-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-750 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Ekran Görüntüsünü Gör</span>
                  </button>

                  <a
                    href={sub.taskUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white text-xs font-medium border border-slate-800 transition"
                  >
                    <span>Görev Linki</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Image Preview Lightbox */}
      <ImagePreviewModal
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage}
        title="Görev Kanıt Ekran Görüntüsü"
      />
    </div>
  );
};
