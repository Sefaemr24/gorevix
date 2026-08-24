import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { AuthView } from './components/AuthView';
import { HomeView } from './components/HomeView';
import { TasksView } from './components/TasksView';
import { CreateTaskView } from './components/CreateTaskView';
import { ProofsView } from './components/ProofsView';
import { AccountsView } from './components/AccountsView';
import { TeamView } from './components/TeamView';
import { BalanceView } from './components/BalanceView';
import { WithdrawView } from './components/WithdrawView';
import { ProfileView } from './components/ProfileView';
import { SupportView } from './components/SupportView';
import { AdminPanel } from './components/AdminPanel';
import { BanNoticeModal } from './components/BanNoticeModal';
import { BrandLogo } from './components/BrandLogo';
import { NotificationModal } from './components/NotificationModal';
import { Menu, Wallet, Bell, Sparkles } from 'lucide-react';
import { formatCurrency } from './lib/utils';
import { api, getStoredToken, removeStoredToken } from './lib/api';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import type { User, ActiveTab, Task, TaskSubmission, SocialAccount, AppNotification } from './types';

function MainLayout({
  currentUser,
  setCurrentUser,
  onLogout,
}: {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  onLogout: () => void;
}) {
  const { palette } = useTheme();
  const [activeTab, setActiveTab] = useState<ActiveTab | 'admin'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // App data
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);

  // Notifications state
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [notificationModalOpen, setNotificationModalOpen] = useState<boolean>(false);

  // Load user data & notifications
  const loadUserData = async () => {
    try {
      const [tasksRes, submissionsRes, accountsRes, meRes, notifRes] = await Promise.all([
        api.getTasks(),
        api.getMySubmissions(),
        api.getMyAccounts(),
        api.getCurrentUser(),
        api.getNotifications().catch(() => ({ notifications: [], unreadCount: 0 })),
      ]);

      setTasks(tasksRes.tasks || []);
      setSubmissions(submissionsRes.submissions || []);
      setAccounts(accountsRes.accounts || []);
      if (meRes?.user) {
        setCurrentUser(meRes.user);
      }
      if (notifRes) {
        setNotifications(notifRes.notifications || []);
        setUnreadNotificationsCount(notifRes.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to load application data:', err);
    }
  };

  useEffect(() => {
    loadUserData();
    // Poll notifications every 30 seconds
    const interval = setInterval(async () => {
      try {
        const notifRes = await api.getNotifications();
        setNotifications(notifRes.notifications || []);
        setUnreadNotificationsCount(notifRes.unreadCount || 0);
      } catch (e) {
        // silent
      }
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadNotificationsCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotificationsCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await api.deleteNotification(id);
      const target = notifications.find((n) => n.id === id);
      if (target && !target.isRead) {
        setUnreadNotificationsCount((prev) => Math.max(0, prev - 1));
      }
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleClearAllNotifications = async () => {
    try {
      await api.clearAllNotifications();
      setNotifications([]);
      setUnreadNotificationsCount(0);
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  const approvedPlatforms = accounts
    .filter((a) => a.status === 'approved')
    .map((a) => a.platform);

  const pendingProofsCount = submissions.filter((s) => s.status === 'pending').length;
  const approvedProofsCount = submissions.filter((s) => s.status === 'approved').length;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-slate-700 selection:text-white">
      {/* Persistent Desktop / Responsive Mobile Drawer Sidebar */}
      <Sidebar
        user={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={onLogout}
        isOpenMobile={mobileMenuOpen}
        setIsOpenMobile={setMobileMenuOpen}
        unreadNotificationsCount={unreadNotificationsCount}
        onOpenNotifications={() => setNotificationModalOpen(true)}
      />

      {/* Main App Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Header Bar */}
        <header className="hidden lg:flex items-center justify-between px-8 py-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-bold text-white tracking-tight">
              {activeTab === 'home' && 'Genel Bakış'}
              {activeTab === 'tasks' && 'Mevcut Görevler'}
              {activeTab === 'create_task' && 'Görev Ver (Reklam Oluştur)'}
              {activeTab === 'proofs' && 'Kanıtlarım ve Durumlar'}
              {activeTab === 'accounts' && 'Bağlı Sosyal Hesaplar'}
              {activeTab === 'team' && 'görevKazan Ekibi'}
              {activeTab === 'balance' && 'Bakiye ve Finansal Geçmiş'}
              {activeTab === 'withdraw' && 'Para Çekme Talebi'}
              {activeTab === 'profile' && 'Profil ve Tema Ayarları'}
              {activeTab === 'support' && 'Destek ve Yardım Talepleri'}
              {activeTab === 'admin' && 'Yönetici Kontrol Paneli'}
            </h1>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${palette.classes.badge} uppercase tracking-wider`}>
              {palette.turkishName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Görev Ver Bakiyesi */}
            {(currentUser.advertiserBalance ?? 0) > 0 && (
              <button
                onClick={() => setActiveTab('create_task')}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-amber-400 text-xs font-semibold transition"
                title="Görev Ver Bakiyesi Detayları"
              >
                <span className="text-[11px] text-slate-400">Reklam Bakiye:</span>
                <span className="font-bold">{formatCurrency(currentUser.advertiserBalance || 0)}</span>
              </button>
            )}

            {/* Kazanç Bakiyesi */}
            <button
              onClick={() => setActiveTab('balance')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl ${palette.classes.bgLight} ${palette.classes.bgLightHover} border ${palette.classes.borderLight} ${palette.classes.text} font-bold text-xs transition shadow-sm`}
              title="Kazanç Bakiyesi Detayları"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{formatCurrency(currentUser.balance)}</span>
            </button>

            {/* Bildirimler (Bell) Button */}
            <button
              onClick={() => setNotificationModalOpen(true)}
              className={`relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-800/90 transition flex items-center justify-center group`}
              aria-label="Bildirimler"
              title="Bildirimler"
            >
              <Bell className="w-4 h-4 group-hover:scale-110 transition-transform" />
              {unreadNotificationsCount > 0 && (
                <span
                  className={`absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full ${palette.classes.bg} px-1 text-[10px] font-black text-slate-950 ring-2 ring-slate-950 animate-pulse`}
                >
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Mobile Header Bar */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 transition"
            aria-label="Menüyü Aç"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button onClick={() => setActiveTab('home')} className="focus:outline-none">
            <BrandLogo size="sm" />
          </button>

          <div className="flex items-center gap-2">
            {/* Mobile Bell Button */}
            <button
              onClick={() => setNotificationModalOpen(true)}
              className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
              aria-label="Bildirimler"
              title="Bildirimler"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span
                  className={`absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full ${palette.classes.bg} px-1 text-[10px] font-black text-slate-950 ring-2 ring-slate-950`}
                >
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Mobile Balance Button */}
            <button
              onClick={() => setActiveTab('balance')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${palette.classes.bgLight} border ${palette.classes.borderLight} ${palette.classes.text} font-bold text-xs`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{formatCurrency(currentUser.balance)}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeTab === 'home' && (
            <HomeView
              user={currentUser}
              setActiveTab={setActiveTab}
              availableTasksCount={tasks.length}
              approvedAccountsCount={approvedPlatforms.length}
              pendingProofsCount={pendingProofsCount}
              approvedProofsCount={approvedProofsCount}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              approvedPlatforms={approvedPlatforms}
              onTaskSubmitted={loadUserData}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'create_task' && (
            <CreateTaskView
              user={currentUser}
              onUserDataRefresh={loadUserData}
            />
          )}

          {activeTab === 'proofs' && <ProofsView submissions={submissions} />}

          {activeTab === 'accounts' && (
            <AccountsView accounts={accounts} onAccountsUpdated={loadUserData} />
          )}

          {activeTab === 'team' && (
            <TeamView user={currentUser} onUserUpdated={loadUserData} />
          )}

          {activeTab === 'balance' && (
            <BalanceView user={currentUser} setActiveTab={setActiveTab} />
          )}

          {activeTab === 'withdraw' && (
            <WithdrawView
              user={currentUser}
              onWithdrawalSubmitted={loadUserData}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView user={currentUser} onUserUpdated={(u) => setCurrentUser(u)} />
          )}

          {activeTab === 'support' && <SupportView user={currentUser} />}

          {activeTab === 'admin' && (currentUser.role === 'admin' || currentUser.role === 'yonetici') && (
            <AdminPanel currentUser={currentUser} onRefreshData={loadUserData} />
          )}
        </main>

        {/* Application Footer */}
        <Footer onNavigate={(tab) => setActiveTab(tab)} />
      </div>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notificationModalOpen}
        onClose={() => setNotificationModalOpen(false)}
        notifications={notifications}
        unreadCount={unreadNotificationsCount}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onDeleteNotification={handleDeleteNotification}
        onClearAll={handleClearAllNotifications}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          setNotificationModalOpen(false);
        }}
      />
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Ban modal state
  const [banModalOpen, setBanModalOpen] = useState(false);
  const [banInfo, setBanInfo] = useState<{ reason?: string; expiresAt?: string | null }>({});

  // Fetch current authenticated user
  const checkAuth = async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.getCurrentUser();
      if (res.user.isBanned) {
        setBanInfo({
          reason: res.user.banReason,
          expiresAt: res.user.banExpiresAt,
        });
        setBanModalOpen(true);
        removeStoredToken();
        setCurrentUser(null);
      } else {
        setCurrentUser(res.user);
      }
    } catch (err: any) {
      console.warn('Auth check error:', err);
      if (err.data?.isBanned || err.status === 403) {
        setBanInfo({
          reason: err.data?.banReason,
          expiresAt: err.data?.banExpiresAt,
        });
        setBanModalOpen(true);
      }
      removeStoredToken();
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      // ignore
    }
    removeStoredToken();
    setCurrentUser(null);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400 gap-4">
        <BrandLogo size="lg" />
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium animate-pulse">
          <span>Uygulama yükleniyor...</span>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider user={currentUser} onUserThemeUpdated={(u) => setCurrentUser(u)}>
      {!currentUser ? (
        <AuthView
          onSuccess={handleAuthSuccess}
          onAuthSuccess={handleAuthSuccess}
          onBanDetected={(info) => {
            setBanInfo(info);
            setBanModalOpen(true);
          }}
        />
      ) : (
        <MainLayout
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          onLogout={handleLogout}
        />
      )}

      {/* Ban notice modal */}
      <BanNoticeModal
        isOpen={banModalOpen}
        onClose={() => setBanModalOpen(false)}
        banReason={banInfo.reason}
        banExpiresAt={banInfo.expiresAt}
      />
    </ThemeProvider>
  );
}
