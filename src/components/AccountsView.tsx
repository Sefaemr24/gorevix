import React, { useState } from 'react';
import {
  Share2,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Upload,
  AlertCircle,
  Trash2,
  Eye,
  Sparkles,
  X,
  Info,
} from 'lucide-react';
import { getPlatformInfo, fileToBase64, formatDate } from '../lib/utils';
import { api } from '../lib/api';
import { ImagePreviewModal } from './ImagePreviewModal';
import type { SocialAccount, SocialPlatform } from '../types';

interface AccountsViewProps {
  accounts: SocialAccount[];
  onAccountsUpdated: () => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({ accounts, onAccountsUpdated }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>('instagram');
  const [accountUsername, setAccountUsername] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const supportedPlatforms: { id: SocialPlatform; label: string; placeholder: string; desc: string }[] = [
    {
      id: 'instagram',
      label: 'Instagram',
      placeholder: '@kullanici_adiniz veya Profil Linkiniz',
      desc: 'Instagram profil sayfanızın ekran görüntüsü',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      placeholder: '@tiktok_kullanici_adiniz',
      desc: 'TikTok profil sayfanızın ekran görüntüsü',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      placeholder: '@kanal_adiniz veya Kanal Linkiniz',
      desc: 'YouTube kanalınızın / profilinizin ekran görüntüsü',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      placeholder: 'Facebook Profil Linkiniz veya Adınız',
      desc: 'Facebook profilinizin ekran görüntüsü',
    },
    {
      id: 'google',
      label: 'Google',
      placeholder: 'Google Hesap Adınız / Yerel Rehber Adınız',
      desc: 'Google Haritalar / Profil ekran görüntüsü',
    },
    {
      id: 'twitter',
      label: 'Twitter (X)',
      placeholder: '@x_kullanici_adiniz',
      desc: 'Twitter (X) profilinizin ekran görüntüsü',
    },
  ];

  // Check which platforms are already added
  const existingPlatformSet = new Set(accounts.map((a) => a.platform));

  const handleOpenAddModal = (platform?: SocialPlatform) => {
    // Find first platform not yet added
    const targetPlatform = platform || supportedPlatforms.find((p) => !existingPlatformSet.has(p.id))?.id || 'instagram';
    setSelectedPlatform(targetPlatform);
    setAccountUsername('');
    setProfilePhoto(null);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      setProfilePhoto(base64);
      setErrorMsg(null);
    } catch {
      setErrorMsg('Fotoğraf yüklenemedi. Lütfen başka bir görsel seçiniz.');
    }
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountUsername.trim() || !profilePhoto) {
      setErrorMsg('Lütfen kullanıcı adınızı ve profil doğrulama ekran görüntüsünü ekleyiniz.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      await api.addAccount({
        platform: selectedPlatform,
        accountUsername,
        profilePhotoUrl: profilePhoto,
      });

      setModalOpen(false);
      onAccountsUpdated();
    } catch (err: any) {
      setErrorMsg(err.message || 'Hesap eklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Bu hesabı silmek istediğinize emin misiniz?')) return;
    try {
      await api.deleteAccount(id);
      onAccountsUpdated();
    } catch (err: any) {
      alert(err.message || 'Hesap silinemedi.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Share2 className="w-6 h-6 text-emerald-400" />
            <span>Sosyal Medya Hesaplarım</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Her platform için 1 adet hesap ekleyebilirsiniz. Görev yapabilmek için hesabınızın admin tarafından onaylanması gerekir.
          </p>
        </div>

        {accounts.length < supportedPlatforms.length && (
          <button
            onClick={() => handleOpenAddModal()}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Hesap Ekle</span>
          </button>
        )}
      </div>

      {/* Info Notice Banner */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-white block">Hesap Onay Kuralı</span>
          <p className="text-slate-400 leading-relaxed">
            Eklediğiniz hesaplar <strong className="text-amber-300">"Onay Bekliyor"</strong> durumunda kaydedilir. Admin ekibimiz hesabınızı onayladığında o platforma ait tüm görevler anında açılır.
          </p>
        </div>
      </div>

      {/* Platform Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {supportedPlatforms.map((p) => {
          const pInfo = getPlatformInfo(p.id);
          const account = accounts.find((a) => a.platform === p.id);

          return (
            <div
              key={p.id}
              className={`rounded-3xl border p-5 flex flex-col justify-between transition shadow-lg relative ${
                account
                  ? 'bg-slate-900/90 border-slate-800'
                  : 'bg-slate-950/50 border-slate-850 hover:border-slate-750'
              }`}
            >
              <div>
                {/* Platform Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${pInfo.bgColor} ${pInfo.color} ${pInfo.borderColor}`}
                    >
                      {p.label}
                    </span>
                  </div>

                  {account ? (
                    <div>
                      {account.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300">
                          <Clock className="w-3 h-3 text-amber-400" />
                          Onay Bekliyor
                        </span>
                      )}
                      {account.status === 'approved' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Onaylandı
                        </span>
                      )}
                      {account.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/10 border border-red-500/30 text-red-300">
                          <XCircle className="w-3 h-3 text-red-400" />
                          Reddedildi
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-500 font-medium">Hesap Eklenmedi</span>
                  )}
                </div>

                {/* Account Details or Empty State */}
                {account ? (
                  <div className="space-y-3">
                    <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">
                        Kayıtlı Kullanıcı Adı
                      </div>
                      <div className="text-sm font-bold text-white truncate mt-0.5">
                        {account.accountUsername}
                      </div>
                    </div>

                    {account.status === 'rejected' && (
                      <div className="p-3 rounded-2xl bg-red-950/30 border border-red-900/50 text-xs text-red-200">
                        <span className="font-bold block text-[10px] text-red-400 uppercase">
                          Red Sebebi:
                        </span>
                        {account.rejectionReason || 'Profil doğrulaması yapılamadı.'}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-4 text-center">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {p.label} platformundaki görevleri yapabilmek için önce hesabınızı tanımlayın.
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center gap-2">
                {account ? (
                  <>
                    <button
                      onClick={() => setPreviewImage(account.profilePhotoUrl)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-750 flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Fotoğrafı Gör</span>
                    </button>

                    <button
                      onClick={() => handleDeleteAccount(account.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition"
                      title="Hesabı Kaldır"
                      aria-label="Hesabı Kaldır"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleOpenAddModal(p.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white text-xs font-bold border border-slate-750 hover:border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{p.label} Hesabı Ekle</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD ACCOUNT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl my-8">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Sosyal Medya Hesabı Ekle</h2>
                <p className="text-xs text-slate-400">Her platform için yalnızca 1 hesap ekleyebilirsiniz</p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Platform Seçiniz *
                </label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value as SocialPlatform)}
                  className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white"
                >
                  {supportedPlatforms.map((p) => {
                    const alreadyHas = existingPlatformSet.has(p.id);
                    return (
                      <option key={p.id} value={p.id} disabled={alreadyHas}>
                        {p.label} {alreadyHas ? '(Zaten Eklendi)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Kullanıcı Adınız veya Profil Linkiniz *
                </label>
                <input
                  type="text"
                  required
                  value={accountUsername}
                  onChange={(e) => setAccountUsername(e.target.value)}
                  placeholder={
                    supportedPlatforms.find((p) => p.id === selectedPlatform)?.placeholder ||
                    '@kullanici_adiniz'
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Profil Ekran Görüntüsü / Kanıt Fotoğrafı *
                </label>
                <div className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 text-center bg-slate-950/50 transition">
                  {profilePhoto ? (
                    <div className="space-y-2">
                      <img
                        src={profilePhoto}
                        alt="Yüklenen profil"
                        className="max-h-36 mx-auto rounded-lg border border-slate-800 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setProfilePhoto(null)}
                        className="text-xs text-red-400 hover:text-red-300 font-medium"
                      >
                        Fotoğrafı Değiştir
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block py-3">
                      <Upload className="w-7 h-7 text-slate-500 mx-auto mb-2" />
                      <span className="text-xs font-semibold text-emerald-400 block">
                        Profil Fotoğrafı Seç
                      </span>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">
                        Profilinizin size ait olduğunu gösteren ekran görüntüsü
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

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold rounded-xl text-xs transition"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={loading || !profilePhoto || !accountUsername.trim()}
                  className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Ekleniyor...' : 'Hesabı Onaya Gönder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Preview Lightbox */}
      <ImagePreviewModal
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage}
        title="Sosyal Medya Profil Ekran Görüntüsü"
      />
    </div>
  );
};
