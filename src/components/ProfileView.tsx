import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  Lock,
  Calendar,
  Shield,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Save,
  KeyRound,
  Palette as PaletteIcon,
  Sparkles,
  Check,
  Eye,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { api } from '../lib/api';
import { useTheme } from '../context/ThemeContext';
import { THEME_PALETTES, PaletteConfig } from '../lib/theme';
import type { User, ThemeColorPalette } from '../types';

interface ProfileViewProps {
  user: User;
  onUserUpdated: (user: User) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUserUpdated }) => {
  const { theme, palette, setTheme, saveTheme, isSaving, palettes } = useTheme();

  const [fullName, setFullName] = useState(user.fullName || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Selected theme in UI (allows previewing before/as you save)
  const [selectedTheme, setSelectedTheme] = useState<ThemeColorPalette>(
    user.themeColor && THEME_PALETTES[user.themeColor] ? user.themeColor : theme
  );
  const [themeSuccess, setThemeSuccess] = useState<string | null>(null);
  const [themeError, setThemeError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(user.fullName || '');
    if (user.themeColor && THEME_PALETTES[user.themeColor]) {
      setSelectedTheme(user.themeColor);
    }
  }, [user.fullName, user.themeColor]);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSelectPalette = (themeKey: ThemeColorPalette) => {
    setSelectedTheme(themeKey);
    setTheme(themeKey); // Apply live preview immediately
    setThemeSuccess(null);
    setThemeError(null);
  };

  const handleSaveTheme = async () => {
    setThemeError(null);
    setThemeSuccess(null);

    try {
      const ok = await saveTheme(selectedTheme);
      if (ok) {
        setThemeSuccess(`"${THEME_PALETTES[selectedTheme].turkishName}" tema paleti ayarlarınıza kaydedildi.`);
      } else {
        setThemeSuccess(`Tema yerel olarak uygulandı.`);
      }
    } catch (err: any) {
      setThemeError(err.message || 'Tema kaydedilemedi.');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);
    setUpdatingProfile(true);

    try {
      const res = await api.updateProfile({ fullName, themeColor: selectedTheme });
      setProfileSuccess('Profil bilgileriniz başarıyla güncellendi.');
      onUserUpdated(res.user);
    } catch (err: any) {
      setProfileError(err.message || 'Profil güncellenemedi.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 6) {
      setPasswordError('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }

    setUpdatingPassword(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setPasswordSuccess('Şifreniz başarıyla değiştirildi.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setPasswordError(err.message || 'Şifre güncellenemedi.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const activePalette = THEME_PALETTES[selectedTheme] || palette;
  const isThemeChangedFromSaved = (user.themeColor || 'emerald') !== selectedTheme;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <UserIcon className={`w-6 h-6 ${palette.classes.text} transition-colors duration-300`} />
          <span>Profil ve Hesap Ayarları</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Kişisel bilgilerinizi, tema renk paletinizi ve güvenlik tercihlerinizi buradan yönetebilirsiniz.
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${palette.classes.avatarGradient} text-white font-black text-2xl flex items-center justify-center shadow-lg ${palette.classes.glow} transition-all duration-300`}
          >
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">@{user.username}</h2>
              {user.role === 'yonetici' && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 uppercase">
                  Yönetici
                </span>
              )}
              {user.role === 'admin' && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 uppercase">
                  Admin
                </span>
              )}
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${palette.classes.badge} uppercase tracking-wider transition-colors duration-300`}
              >
                {palette.turkishName}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{user.fullName}</p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Kayıt: {formatDate(user.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center gap-4">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Mevcut Bakiye</span>
            <div className={`text-xl font-bold ${palette.classes.text} transition-colors duration-300`}>
              {formatCurrency(user.balance)}
            </div>
          </div>
          <div className={`p-2.5 rounded-xl ${palette.classes.bgLight} ${palette.classes.text} transition-colors duration-300`}>
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* THEME COLOR PALETTE CUSTOMIZATION SECTION */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <PaletteIcon className={`w-5 h-5 ${palette.classes.text} transition-colors duration-300`} />
              <span>Tema ve Renk Paleti Özelleştirme</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Arayüz vurgu renklerini dilediğiniz gibi değiştirin. Seçiminiz anında uygulanır ve profilinize kaydedilir.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveTheme}
            disabled={isSaving}
            className={`px-4 py-2.5 rounded-xl ${palette.classes.btnGradient} font-bold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0`}
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Kaydediliyor...' : 'Temayı Tercihlerime Kaydet'}</span>
          </button>
        </div>

        {themeSuccess && (
          <div className={`p-3 rounded-xl ${palette.classes.badge} text-xs flex items-center gap-2 animate-in fade-in`}>
            <CheckCircle2 className={`w-4 h-4 ${palette.classes.text} shrink-0`} />
            <span>{themeSuccess}</span>
          </div>
        )}

        {themeError && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{themeError}</span>
          </div>
        )}

        {/* Palette Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {palettes.map((p) => {
            const isSelected = selectedTheme === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPalette(p.id)}
                className={`relative p-4 rounded-2xl text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 border ${
                  isSelected
                    ? `${p.classes.border} ${p.classes.bgLight} shadow-lg ${p.classes.glow} ring-1 ${p.classes.ring}`
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950/90'
                }`}
              >
                {/* Top header inside card */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {/* Swatch gradient preview pill */}
                    <div
                      className={`w-6 h-6 rounded-xl bg-gradient-to-tr ${p.previewGradient} shadow-md flex items-center justify-center ring-2 ring-slate-900 shrink-0`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>{p.turkishName}</span>
                        {p.id === 'emerald' && (
                          <span className="text-[9px] px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded font-normal">
                            Klasik
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">{p.name}</div>
                    </div>
                  </div>

                  {/* Radio status */}
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                      isSelected
                        ? `${p.classes.border} ${p.classes.bg}`
                        : 'border-slate-700 bg-slate-900'
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>

                {/* Subtitle / Description */}
                <p className="text-[11px] text-slate-400 leading-tight">
                  {p.description}
                </p>

                {/* Color swatches strip */}
                <div className="flex items-center gap-1.5 pt-1">
                  <span
                    className="w-4 h-4 rounded-full shadow-inner border border-slate-900"
                    style={{ backgroundColor: p.primaryColor }}
                    title="Ana Renk"
                  />
                  <span
                    className="w-4 h-4 rounded-full shadow-inner border border-slate-900"
                    style={{ backgroundColor: p.secondaryColor }}
                    title="İkincil Renk"
                  />
                  <span
                    className="w-4 h-4 rounded-full shadow-inner border border-slate-900"
                    style={{ backgroundColor: p.accentColor }}
                    title="Vurgu Rengi"
                  />
                  <div className="flex-1 h-1.5 rounded-full bg-gradient-to-r ml-1" style={{
                    backgroundImage: `linear-gradient(to right, ${p.primaryColor}, ${p.secondaryColor}, ${p.accentColor})`
                  }} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Live UI Preview Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Eye className={`w-4 h-4 ${palette.classes.text}`} />
              <span className="font-semibold text-slate-300">Canlı Arayüz Önizlemesi</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Aktif Tema: <strong className={palette.classes.text}>{palette.turkishName}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {/* Sample Button */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-2">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Örnek Buton</span>
              <button
                type="button"
                className={`w-full py-2 px-3 rounded-xl ${palette.classes.btnGradient} text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Görev Tamamla</span>
              </button>
            </div>

            {/* Sample Mini Card */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-semibold">
                <span>Örnek Kazanç</span>
                <TrendingUp className={`w-3.5 h-3.5 ${palette.classes.text}`} />
              </div>
              <div className={`text-base font-black ${palette.classes.text}`}>
                +125,50 TL
              </div>
            </div>

            {/* Sample Badges */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-2">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Örnek Rozetler</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${palette.classes.badge}`}>
                  Onaylandı
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${palette.classes.bgLight} ${palette.classes.text} border ${palette.classes.borderLight}`}>
                  VIP Üye
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form 1: Edit Profile */}
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <UserIcon className={`w-4 h-4 ${palette.classes.text}`} />
            <span>Kişisel Bilgiler</span>
          </h3>

          {profileError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          {profileSuccess && (
            <div className={`p-3 rounded-xl ${palette.classes.badge} text-xs flex items-center gap-2`}>
              <CheckCircle2 className={`w-4 h-4 ${palette.classes.text} shrink-0`} />
              <span>{profileSuccess}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Kullanıcı Adı
              </label>
              <input
                type="text"
                disabled
                value={user.username}
                className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                E-posta Adresi
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1">
                Ad Soyad
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ad Soyad giriniz"
                className={`w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 ${palette.classes.borderFocus} rounded-xl text-xs text-white`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Telefon Numarası
              </label>
              <input
                type="tel"
                disabled
                value={user.phone || ''}
                className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed"
              />
            </div>

            <button
              type="submit"
              disabled={updatingProfile || !fullName.trim()}
              className={`w-full py-2.5 px-4 rounded-xl ${palette.classes.btnGradient} font-bold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50`}
            >
              <Save className="w-4 h-4" />
              <span>{updatingProfile ? 'Kaydediliyor...' : 'Ad Soyadı Kaydet'}</span>
            </button>
          </form>
        </div>

        {/* Form 2: Change Password */}
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <KeyRound className={`w-4 h-4 ${palette.classes.text}`} />
            <span>Şifre Değiştir</span>
          </h3>

          {passwordError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className={`p-3 rounded-xl ${palette.classes.badge} text-xs flex items-center gap-2`}>
              <CheckCircle2 className={`w-4 h-4 ${palette.classes.text} shrink-0`} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white mb-1">
                Mevcut Şifre
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 ${palette.classes.borderFocus} rounded-xl text-xs text-white placeholder-slate-500`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1">
                Yeni Şifre (En az 6 karakter)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 ${palette.classes.borderFocus} rounded-xl text-xs text-white placeholder-slate-500`}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={updatingPassword || !currentPassword || !newPassword}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <KeyRound className={`w-4 h-4 ${palette.classes.text}`} />
                <span>{updatingPassword ? 'Şifre Değiştiriliyor...' : 'Yeni Şifreyi Kaydet'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
