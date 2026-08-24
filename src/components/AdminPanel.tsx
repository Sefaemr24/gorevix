import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  FileCheck2,
  Share2,
  Users,
  CheckSquare,
  ArrowDownCircle,
  HelpCircle,
  UserCog,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
  Send,
  ExternalLink,
  Ban,
  Wallet,
  Clock,
  Search,
  Filter,
  CreditCard,
  Building2,
  Save,
  UserCheck,
} from 'lucide-react';
import { formatCurrency, formatDate, getPlatformInfo } from '../lib/utils';
import { api } from '../lib/api';
import { ImagePreviewModal } from './ImagePreviewModal';
import type {
  User,
  UserRole,
  Task,
  TaskSubmission,
  SocialAccount,
  WithdrawalRequest,
  DepositRequest,
  SupportTicket,
  AdminTab,
  SocialPlatform,
} from '../types';

interface AdminPanelProps {
  currentUser: User;
  onRefreshData?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser, onRefreshData }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('proofs');
  const [loading, setLoading] = useState(false);

  // Data states
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Modals & action states
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [processingDepositId, setProcessingDepositId] = useState<string | null>(null);
  const [approveDepositModal, setApproveDepositModal] = useState<DepositRequest | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [rejectReasonModal, setRejectReasonModal] = useState<{
    type: 'submission' | 'account' | 'withdrawal' | 'team' | 'deposit';
    id: string;
  } | null>(null);
  const [reasonInput, setReasonInput] = useState('');

  // Task creation/edit state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPlatform, setTaskPlatform] = useState<SocialPlatform>('instagram');
  const [taskUrl, setTaskUrl] = useState('');
  const [taskReward, setTaskReward] = useState('5.00');
  const [taskQuota, setTaskQuota] = useState('100');

  // Balance & Ban Modals
  const [balanceModalUser, setBalanceModalUser] = useState<User | null>(null);
  const [balanceAmount, setBalanceAmount] = useState('50');
  const [balanceReason, setBalanceReason] = useState('Yönetici bakiye yüklemesi');

  const [banModalUser, setBanModalUser] = useState<User | null>(null);
  const [banReason, setBanReason] = useState('Kural ihlali ve sahte kanıt gönderimi');
  const [banDurationDays, setBanDurationDays] = useState('7');

  // Role Management State
  const [selectedRoles, setSelectedRoles] = useState<Record<string, UserRole>>({});
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
  const [roleModalUser, setRoleModalUser] = useState<User | null>(null);
  const [roleModalSelection, setRoleModalSelection] = useState<UserRole>('user');

  // Active support ticket in admin
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [adminReplyMessage, setAdminReplyMessage] = useState('');

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  const isYonetici = currentUser.role === 'yonetici';

  // Load all admin data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [
        subsRes,
        depositsRes,
        accsRes,
        teamRes,
        tasksRes,
        withsRes,
        ticksRes,
        usersRes,
      ] = await Promise.all([
        api.adminGetSubmissions(),
        api.adminGetDeposits(),
        api.adminGetAccounts(),
        api.adminGetTeamMembers(),
        api.adminGetTasks(),
        api.adminGetWithdrawals(),
        api.adminGetTickets(),
        api.adminGetUsers(),
      ]);

      setSubmissions(subsRes.submissions);
      setDeposits(depositsRes.deposits || []);
      setAccounts(accsRes.accounts);
      setTeamMembers(teamRes.teamMembers);
      setTasks(tasksRes.tasks);
      setWithdrawals(withsRes.withdrawals);
      setTickets(ticksRes.tickets);
      setUsers(usersRes.users);

      if (selectedTicket) {
        const found = ticksRes.tickets.find((t: any) => t.id === selectedTicket.id);
        if (found) setSelectedTicket(found);
      }
    } catch (err) {
      console.error('Admin data load failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Handlers for Submissions
  const handleApproveSubmission = async (id: string) => {
    if (!confirm('Bu görev kanıtını onaylayıp kullanıcının bakiyesine ödülü eklemek istiyor musunuz?')) return;
    try {
      await api.adminApproveSubmission(id);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  const handleRejectSubmission = async () => {
    if (!rejectReasonModal) return;
    try {
      await api.adminRejectSubmission(rejectReasonModal.id, reasonInput);
      setRejectReasonModal(null);
      setReasonInput('');
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  // Handlers for Accounts
  const handleApproveAccount = async (id: string) => {
    try {
      await api.adminApproveAccount(id);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  const handleRejectAccount = async () => {
    if (!rejectReasonModal) return;
    try {
      await api.adminRejectAccount(rejectReasonModal.id, reasonInput);
      setRejectReasonModal(null);
      setReasonInput('');
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  // Handlers for Team Members
  const handleApproveTeam = async (userId: string) => {
    try {
      await api.adminApproveTeamMember(userId);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  const handleRejectTeam = async () => {
    if (!rejectReasonModal) return;
    try {
      await api.adminRejectTeamMember(rejectReasonModal.id);
      setRejectReasonModal(null);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  const handleRemoveTeam = async (userId: string) => {
    if (!confirm('Bu üyeyi ekipten ve sohbetten çıkarmak istediğinize emin misiniz?')) return;
    try {
      await api.adminRemoveTeamMember(userId);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  // Handlers for Tasks
  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.adminUpdateTask(editingTask.id, {
          title: taskTitle,
          description: taskDesc,
          platform: taskPlatform,
          taskUrl,
          reward: Number(taskReward),
          quotaLimit: Number(taskQuota),
        });
      } else {
        await api.adminCreateTask({
          title: taskTitle,
          description: taskDesc,
          platform: taskPlatform,
          taskUrl,
          reward: Number(taskReward),
          quotaLimit: Number(taskQuota),
        });
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'Görev kaydedilemedi.');
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Bu görevi silmek istediğinize emin misiniz?')) return;
    try {
      await api.adminDeleteTask(id);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'Görev silinemedi.');
    }
  };

  // Handlers for Withdrawals
  const handleCompleteWithdrawal = async (id: string) => {
    if (!confirm('Bu çekim talebini "Tamamlandı" olarak işaretlemek ve ödemeyi onaylamak istiyor musunuz?')) return;
    try {
      await api.adminCompleteWithdrawal(id);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  const handleRejectWithdrawal = async () => {
    if (!rejectReasonModal) return;
    try {
      await api.adminRejectWithdrawal(rejectReasonModal.id, reasonInput);
      setRejectReasonModal(null);
      setReasonInput('');
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  // Handlers for Deposit Requests (Bakiye Yükleme Talepleri)
  const handleApproveDeposit = (id: string) => {
    const dep = deposits.find((d) => d.id === id);
    if (!dep) return;
    if (dep.status !== 'pending') {
      alert('Bu ödeme talebi daha önce sonuçlandırılmıştır.');
      return;
    }
    setApproveDepositModal(dep);
  };

  const executeApproveDeposit = async (id: string) => {
    if (processingDepositId) return;

    const dep = deposits.find((d) => d.id === id);
    if (!dep) return;
    if (dep.status !== 'pending') {
      alert('Bu ödeme talebi daha önce sonuçlandırılmıştır.');
      setApproveDepositModal(null);
      return;
    }

    setProcessingDepositId(id);
    try {
      const res = await api.adminReviewDeposit(id, { action: 'approve' });

      // Yerel talepler listesinde anında onayla
      setDeposits((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                status: 'approved',
                processedAt: new Date().toISOString(),
                approvedBy: currentUser.id,
                approvedByUsername: currentUser.username,
              }
            : d
        )
      );

      // Kullanıcı listesi yüklüyse Görev Ver bakiyesini güncelle
      if (res.user) {
        setUsers((prev) =>
          prev.map((u) => (u.id === res.user?.id ? { ...u, advertiserBalance: res.user.advertiserBalance } : u))
        );
      }

      setApproveDepositModal(null);
      setSuccessToast(res.message || 'Ödeme başarıyla onaylandı ve bakiye eklendi.');
      await loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'Ödeme onaylanırken bir hata oluştu.');
    } finally {
      setProcessingDepositId(null);
    }
  };

  const handleRejectDeposit = async () => {
    if (!rejectReasonModal) return;
    const targetId = rejectReasonModal.id;
    setProcessingDepositId(targetId);
    try {
      const res = await api.adminReviewDeposit(targetId, {
        action: 'reject',
        rejectionReason: reasonInput,
      });

      setDeposits((prev) =>
        prev.map((d) =>
          d.id === targetId
            ? {
                ...d,
                status: 'rejected',
                rejectionReason: reasonInput || 'Ödeme reddedildi.',
                processedAt: new Date().toISOString(),
                approvedBy: currentUser.id,
                approvedByUsername: currentUser.username,
              }
            : d
        )
      );

      setRejectReasonModal(null);
      setReasonInput('');
      setSuccessToast(res.message || 'Ödeme talebi reddedildi.');
      await loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'İşlem başarısız.');
    } finally {
      setProcessingDepositId(null);
    }
  };

  // Handlers for Support Tickets
  const handleAdminSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !adminReplyMessage.trim()) return;

    try {
      await api.adminReplyTicket(selectedTicket.id, adminReplyMessage);
      setAdminReplyMessage('');
      loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Yanıt gönderilemedi.');
    }
  };

  // Handlers for User Balance & Ban
  const handleAddUserBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanceModalUser) return;
    try {
      await api.adminAddUserBalance(balanceModalUser.id, Number(balanceAmount), balanceReason);
      setBalanceModalUser(null);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'Bakiye eklenemedi.');
    }
  };

  const handleBanUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banModalUser) return;
    try {
      await api.adminBanUser(banModalUser.id, banReason, Number(banDurationDays));
      setBanModalUser(null);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'Kullanıcı engellenemedi.');
    }
  };

  const handleUnbanUser = async (userId: string) => {
    if (!confirm('Bu kullanıcının engelini kaldırmak istediğinize emin misiniz?')) return;
    try {
      await api.adminUnbanUser(userId);
      loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      alert(err.message || 'Engel kaldırılamadı.');
    }
  };

  // User Role Management Handler with Save action
  const handleSaveRole = async (userId: string, targetRoleOverride?: UserRole) => {
    if (savingRoleId) return;
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    const newRole = targetRoleOverride || selectedRoles[userId] || targetUser.role;

    // Aynı rol kontrolü
    if (newRole === targetUser.role && !targetRoleOverride) {
      setSuccessToast('Kullanıcı zaten bu role sahip.');
      return;
    }

    setSavingRoleId(userId);
    try {
      const res = await api.adminUpdateUserRole(userId, newRole);

      // Veritabanından gelen güncel rolü yerel duruma uygula
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );

      // Geçici seçim kaydını temizle
      setSelectedRoles((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });

      setSuccessToast(res.message || 'Rol başarıyla kaydedildi.');
      alert('Rol başarıyla kaydedildi.');
      await loadAdminData();
      onRefreshData?.();
    } catch (err: any) {
      // Hata durumunda geçici seçimi eski role döndür
      setSelectedRoles((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      alert(err.message || 'Rol kaydedilemedi.');
    } finally {
      setSavingRoleId(null);
      setRoleModalUser(null);
    }
  };

  const pendingProofs = submissions.filter((s) => s.status === 'pending');
  const pendingDeposits = deposits.filter((d) => d.status === 'pending');
  const pendingAccounts = accounts.filter((a) => a.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const pendingTeamApps = users.filter((u) => u.teamStatus === 'pending');
  const openTickets = tickets.filter((t) => t.status === 'open');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Admin Top Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-purple-500/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-lg">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white">görevKazan Yönetim Paneli</h1>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40">
                {currentUser.role === 'yonetici' ? 'Süper Yönetici' : 'Admin'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Görev onayları, bakiye yüklemeleri, sosyal hesaplar, para çekimleri ve kullanıcı yönetim merkezi
            </p>
          </div>
        </div>

        <button
          onClick={loadAdminData}
          disabled={loading}
          className="self-start md:self-auto py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-750 transition flex items-center gap-2 cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5 text-purple-400" />
          <span>{loading ? 'Yenileniyor...' : 'Verileri Yenile'}</span>
        </button>
      </div>

      {/* Success Notification Banner */}
      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-between text-xs font-bold animate-in fade-in slide-in-from-top-2 shadow-lg shadow-emerald-500/10">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-emerald-400 hover:text-emerald-200 px-2 py-1 rounded-lg bg-emerald-500/20 text-xs transition cursor-pointer"
          >
            Tamam
          </button>
        </div>
      )}

      {/* Admin Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {[
          {
            id: 'proofs' as AdminTab,
            label: 'Kanıt Onayları',
            icon: FileCheck2,
            badge: pendingProofs.length > 0 ? pendingProofs.length : null,
            badgeColor: 'bg-amber-500',
          },
          {
            id: 'deposits' as AdminTab,
            label: 'Bakiye Yükleme Talepleri',
            icon: CreditCard,
            badge: pendingDeposits.length > 0 ? pendingDeposits.length : null,
            badgeColor: 'bg-emerald-400',
          },
          {
            id: 'accounts' as AdminTab,
            label: 'Hesap Onayları',
            icon: Share2,
            badge: pendingAccounts.length > 0 ? pendingAccounts.length : null,
            badgeColor: 'bg-amber-500',
          },
          {
            id: 'support' as AdminTab,
            label: 'Destek Talepleri',
            icon: HelpCircle,
            badge: openTickets.length > 0 ? openTickets.length : null,
            badgeColor: 'bg-red-400',
          },
          ...(isYonetici
            ? [
                {
                  id: 'team' as AdminTab,
                  label: 'Ekip Başvuruları',
                  icon: Users,
                  badge: pendingTeamApps.length > 0 ? pendingTeamApps.length : null,
                  badgeColor: 'bg-amber-500',
                },
                {
                  id: 'tasks' as AdminTab,
                  label: `Görev Yönetimi (${tasks.length})`,
                  icon: CheckSquare,
                  badge: null,
                  badgeColor: '',
                },
                {
                  id: 'withdrawals' as AdminTab,
                  label: 'Çekim Talepleri',
                  icon: ArrowDownCircle,
                  badge: pendingWithdrawals.length > 0 ? pendingWithdrawals.length : null,
                  badgeColor: 'bg-emerald-400',
                },
                {
                  id: 'users' as AdminTab,
                  label: `Kullanıcılar (${users.length})`,
                  icon: UserCog,
                  badge: null,
                  badgeColor: '',
                },
              ]
            : []),
        ].map((tabItem) => {
          const Icon = tabItem.icon;
          const isActive = activeTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              onClick={() => setActiveTab(tabItem.id)}
              className={`py-2.5 px-4 rounded-2xl text-xs font-bold whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tabItem.label}</span>
              {tabItem.badge !== null && (
                <span className={`px-1.5 py-0.5 rounded-full text-slate-950 font-black text-[10px] ${tabItem.badgeColor}`}>
                  {tabItem.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ===================== TAB 1: PROOFS ===================== */}
      {activeTab === 'proofs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Görev Kanıtları ({submissions.length})
            </h2>
          </div>

          {submissions.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
              Henüz görev kanıtı gönderilmemiş.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {submissions.map((sub) => {
                const pInfo = getPlatformInfo(sub.platform);

                return (
                  <div
                    key={sub.id}
                    className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${pInfo.bgColor} ${pInfo.color} ${pInfo.borderColor}`}
                        >
                          {pInfo.label}
                        </span>
                        <span className="text-xs font-bold text-emerald-400">
                          +{formatCurrency(sub.reward)}
                        </span>
                      </div>

                      {sub.status === 'pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          Onay Bekliyor
                        </span>
                      )}
                      {sub.status === 'approved' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          Onaylandı
                        </span>
                      )}
                      {sub.status === 'rejected' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/10 text-red-300 border border-red-500/30">
                          Reddedildi
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-white text-sm">{sub.taskTitle}</h3>
                      <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                        <span>Gönderen:</span>
                        <strong className="text-emerald-400">@{sub.username}</strong>
                        <span>•</span>
                        <span>{formatDate(sub.createdAt)}</span>
                      </div>
                    </div>

                    {sub.proofNote && (
                      <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">
                          Kullanıcı Notu:
                        </span>
                        {sub.proofNote}
                      </div>
                    )}

                    {sub.rejectionReason && (
                      <div className="p-2.5 rounded-xl bg-red-950/30 border border-red-900/50 text-xs text-red-300">
                        <strong>Red Gerekçesi:</strong> {sub.rejectionReason}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPreviewImage(sub.proofImage)}
                          className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Ekran Görüntüsü</span>
                        </button>
                        <a
                          href={sub.taskUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-slate-950 text-slate-400 hover:text-white border border-slate-800 transition"
                          title="Hedef Görev Linki"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      {sub.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setRejectReasonModal({ type: 'submission', id: sub.id });
                              setReasonInput('');
                            }}
                            className="py-1.5 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30 transition cursor-pointer"
                          >
                            Reddet
                          </button>
                          <button
                            onClick={() => handleApproveSubmission(sub.id)}
                            className="py-1.5 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer"
                          >
                            Onayla (+{formatCurrency(sub.reward)})
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 2: DEPOSITS (BAKİYE YÜKLEME TALEPLERİ) ===================== */}
      {activeTab === 'deposits' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Bakiye Yükleme Talepleri ({deposits.length})
            </h2>
            <div className="text-xs text-slate-400">
              Onaylanan tutarlar doğrudan kullanıcının Görev Ver bakiyesine eklenir.
            </div>
          </div>

          {deposits.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
              Henüz bakiye yükleme talebi bulunmuyor.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {deposits.map((dep) => (
                <div
                  key={dep.id}
                  className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400">
                          <CreditCard className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-sm font-black text-white">
                            {formatCurrency(dep.amount)}
                          </div>
                          <div className="text-[11px] font-bold text-teal-400">
                            {dep.paymentMethod}
                          </div>
                        </div>
                      </div>

                      <div>
                        {dep.status === 'pending' && (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            Ödeme Onayı Bekliyor
                          </span>
                        )}
                        {dep.status === 'approved' && (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            Ödeme Onaylandı
                          </span>
                        )}
                        {dep.status === 'rejected' && (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-500/10 text-red-300 border border-red-500/30">
                            Reddedildi
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Kullanıcı:</span>
                        <strong className="text-teal-400">@{dep.username} ({dep.fullName})</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Tutar:</span>
                        <strong className="text-white font-bold">{formatCurrency(dep.amount)}</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Ödeme Yöntemi:</span>
                        <span className="text-slate-200">{dep.paymentMethod} ({dep.bankName})</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Tarih:</span>
                        <span className="text-slate-300">{formatDate(dep.createdAt)}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-[11px]">
                        <span className="text-slate-500">Alıcı IBAN:</span>
                        <span className="font-mono text-slate-400">{dep.iban}</span>
                      </div>
                    </div>

                    {dep.rejectionReason && (
                      <div className="p-2.5 rounded-xl bg-red-950/30 border border-red-900/50 text-xs text-red-300">
                        <strong>Red Gerekçesi:</strong> {dep.rejectionReason}
                      </div>
                    )}

                    {dep.status === 'approved' && (
                      <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Ödeme onaylandı ve kullanıcının Görev Ver bakiyesine eklendi.</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-emerald-950/60">
                          <span>Onaylayan: {dep.approvedByUsername ? `@${dep.approvedByUsername}` : 'Yönetici'}</span>
                          <span>{dep.processedAt ? formatDate(dep.processedAt) : ''}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {dep.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                      <button
                        disabled={processingDepositId === dep.id}
                        onClick={() => {
                          setRejectReasonModal({ type: 'deposit', id: dep.id });
                          setReasonInput('');
                        }}
                        className="py-2 px-3.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30 transition cursor-pointer disabled:opacity-50"
                      >
                        Reddet
                      </button>
                      <button
                        disabled={processingDepositId === dep.id}
                        onClick={() => handleApproveDeposit(dep.id)}
                        className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {processingDepositId === dep.id
                            ? 'Onaylanıyor...'
                            : `Ödemeyi Onayla (+${formatCurrency(dep.amount)})`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: ACCOUNTS ===================== */}
      {activeTab === 'accounts' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Sosyal Medya Hesap Onayları ({accounts.length})
          </h2>

          {accounts.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
              Henüz incelenecek sosyal medya hesabı bulunmuyor.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts.map((acc) => {
                const pInfo = getPlatformInfo(acc.platform);

                return (
                  <div
                    key={acc.id}
                    className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${pInfo.bgColor} ${pInfo.color} ${pInfo.borderColor}`}
                        >
                          {pInfo.label}
                        </span>

                        {acc.status === 'pending' && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            Onay Bekliyor
                          </span>
                        )}
                        {acc.status === 'approved' && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            Onaylandı
                          </span>
                        )}
                        {acc.status === 'rejected' && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-500/10 text-red-300 border border-red-500/30">
                            Reddedildi
                          </span>
                        )}
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1">
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">
                          Kullanıcı / Hesap Adı
                        </div>
                        <div className="text-sm font-bold text-white truncate">
                          {acc.accountUsername}
                        </div>
                        <div className="text-xs text-emerald-400 font-medium">
                          Üye: @{acc.username}
                        </div>
                      </div>

                      {acc.rejectionReason && (
                        <div className="text-xs text-red-300 mt-2">
                          <strong>Ret Sebebi:</strong> {acc.rejectionReason}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800 space-y-2">
                      <button
                        onClick={() => setPreviewImage(acc.profilePhotoUrl)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Profil Fotoğrafını İncele</span>
                      </button>

                      {acc.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setRejectReasonModal({ type: 'account', id: acc.id });
                              setReasonInput('');
                            }}
                            className="flex-1 py-1.5 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30 transition cursor-pointer"
                          >
                            Reddet
                          </button>
                          <button
                            onClick={() => handleApproveAccount(acc.id)}
                            className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer"
                          >
                            Onayla
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: TEAM APPS & MEMBERS ===================== */}
      {activeTab === 'team' && (
        <div className="space-y-6">
          {/* Pending applications */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Bekleyen Ekip Başvuruları ({pendingTeamApps.length})</span>
            </h2>

            {pendingTeamApps.length === 0 ? (
              <div className="text-center py-6 bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-500 text-xs">
                Bekleyen ekip başvurusu yok.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingTeamApps.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-white text-sm">@{u.username}</div>
                      <div className="text-xs text-slate-400">{u.fullName} ({u.phone})</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRejectTeam()}
                        className="py-1.5 px-3 rounded-xl bg-red-500/10 text-red-300 text-xs font-bold border border-red-500/30 transition cursor-pointer"
                      >
                        Reddet
                      </button>
                      <button
                        onClick={() => handleApproveTeam(u.id)}
                        className="py-1.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold transition cursor-pointer"
                      >
                        Ekibe Al
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Members */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Aktif Ekip Üyeleri ({teamMembers.length})</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {teamMembers.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white text-xs">@{m.username}</div>
                    <div className="text-[11px] text-slate-400">{m.fullName}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveTeam(m.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Ekipten Çıkar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 4: TASKS MANAGEMENT ===================== */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Sistem Görevleri ({tasks.length})
            </h2>

            <button
              onClick={() => {
                setEditingTask(null);
                setTaskTitle('');
                setTaskDesc('');
                setTaskPlatform('instagram');
                setTaskUrl('');
                setTaskReward('5.00');
                setTaskQuota('100');
                setTaskModalOpen(true);
              }}
              className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Görev Ekle</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((t) => {
              const pInfo = getPlatformInfo(t.platform);

              return (
                <div
                  key={t.id}
                  className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between space-y-4 shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${pInfo.bgColor} ${pInfo.color} ${pInfo.borderColor}`}
                      >
                        {pInfo.label}
                      </span>
                      <span className="text-base font-black text-emerald-400">
                        {formatCurrency(t.reward)}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-sm mb-1">{t.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{t.description}</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-800 text-xs">
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Doluluk:</span>
                      <span className="text-white font-bold">
                        {t.quotaUsed} / {t.quotaLimit}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          setEditingTask(t);
                          setTaskTitle(t.title);
                          setTaskDesc(t.description);
                          setTaskPlatform(t.platform);
                          setTaskUrl(t.taskUrl);
                          setTaskReward(t.reward.toString());
                          setTaskQuota(t.quotaLimit.toString());
                          setTaskModalOpen(true);
                        }}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-blue-400" />
                        <span>Düzenle</span>
                      </button>

                      <button
                        onClick={() => handleDeleteTask(t.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Görevi Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================== TAB 5: WITHDRAWALS ===================== */}
      {activeTab === 'withdrawals' && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Para Çekim Talepleri (Min 200 TL) ({withdrawals.length})
          </h2>

          {withdrawals.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
              Henüz para çekim talebi oluşturulmamış.
            </div>
          ) : (
            <div className="space-y-3">
              {withdrawals.map((w) => (
                <div
                  key={w.id}
                  className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-black text-emerald-400">
                        {formatCurrency(w.amount)}
                      </span>
                      <span className="text-xs font-bold text-white">@{w.username}</span>
                      <span className="text-xs text-slate-400">({w.fullName})</span>
                    </div>
                    <div className="text-xs font-mono text-slate-300">
                      <strong>Banka:</strong> {w.bankName} • <strong>IBAN:</strong> {w.iban}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Talep Tarihi: {formatDate(w.createdAt)}
                    </div>
                  </div>

                  <div>
                    {w.status === 'pending' ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setRejectReasonModal({ type: 'withdrawal', id: w.id });
                            setReasonInput('');
                          }}
                          className="py-2 px-3.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30 transition cursor-pointer"
                        >
                          Reddet (Bakiye İade)
                        </button>
                        <button
                          onClick={() => handleCompleteWithdrawal(w.id)}
                          className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer"
                        >
                          Ödendi Olarak İşaretle
                        </button>
                      </div>
                    ) : w.status === 'completed' ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                        Ödeme Tamamlandı
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-300 border border-red-500/30">
                        Reddedildi & İade Edildi
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 6: SUPPORT TICKETS ===================== */}
      {activeTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Tickets list */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5 max-h-[550px] overflow-y-auto">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">
              Tüm Destek Talepleri ({tickets.length})
            </h3>
            {tickets.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`w-full text-left p-3 rounded-2xl border transition cursor-pointer ${
                  selectedTicket?.id === t.id
                    ? 'bg-purple-500/15 border-purple-500/40 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>@{t.username}</span>
                  <span>{t.status === 'open' ? '🔴 Bekliyor' : '🟢 Yanıtlandı'}</span>
                </div>
                <div className="font-bold text-xs line-clamp-1">{t.subject}</div>
                <div className="text-[10px] text-slate-500 mt-1">{t.category}</div>
              </button>
            ))}
          </div>

          {/* Right Ticket view & reply */}
          <div className="lg:col-span-2 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col h-[550px] overflow-hidden">
            {selectedTicket ? (
              <>
                <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white text-sm">{selectedTicket.subject}</h3>
                    <div className="text-xs text-emerald-400">@{selectedTicket.username}</div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
                    {selectedTicket.category}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/30">
                  {selectedTicket.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-2xl max-w-[85%] text-xs ${
                        m.senderRole === 'user'
                          ? 'bg-slate-800 text-white'
                          : 'bg-purple-950/50 text-purple-200 border border-purple-800/50 ml-auto'
                      }`}
                    >
                      <div className="flex justify-between text-[10px] opacity-75 mb-1">
                        <strong>{m.senderName}</strong>
                        <span>{formatDate(m.createdAt)}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{m.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAdminSendReply} className="p-3 border-t border-slate-800 flex gap-2">
                  <input
                    type="text"
                    required
                    value={adminReplyMessage}
                    onChange={(e) => setAdminReplyMessage(e.target.value)}
                    placeholder="Yetkili cevabınızı yazın..."
                    className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="py-2 px-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    Yanıtla
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500 text-xs">
                Lütfen bir destek talebi seçiniz.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== TAB 7: USERS MANAGEMENT ===================== */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Kayıtlı Kullanıcılar ({users.length})
            </h2>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kullanıcı adı veya e-posta ara..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-900/90 shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider bg-slate-950/60">
                <tr>
                  <th className="py-3.5 px-4">Kullanıcı</th>
                  <th className="py-3.5 px-4">İletişim</th>
                  <th className="py-3.5 px-4">Rol</th>
                  <th className="py-3.5 px-4">Bakiye</th>
                  <th className="py-3.5 px-4">Durum</th>
                  <th className="py-3.5 px-4 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {users
                  .filter((u) =>
                    searchQuery
                      ? u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        u.email.toLowerCase().includes(searchQuery.toLowerCase())
                      : true
                  )
                  .map((u) => (
                    <tr key={u.id} className="hover:bg-slate-850/50 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">@{u.username}</div>
                        <div className="text-[11px] text-slate-400">{u.fullName}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-300">{u.email}</div>
                        <div className="text-[11px] text-slate-500">{u.phone}</div>
                      </td>
                      <td className="py-3 px-4">
                        {isYonetici ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={selectedRoles[u.id] ?? u.role}
                              onChange={(e) => {
                                const newRole = e.target.value as UserRole;
                                setSelectedRoles((prev) => ({
                                  ...prev,
                                  [u.id]: newRole,
                                }));
                              }}
                              className={`px-2.5 py-1.5 bg-slate-950 border rounded-xl text-xs font-semibold cursor-pointer transition ${
                                selectedRoles[u.id] !== undefined && selectedRoles[u.id] !== u.role
                                  ? 'border-purple-500 text-purple-300 ring-2 ring-purple-500/30'
                                  : 'border-slate-800 text-white hover:border-slate-700'
                              }`}
                            >
                              <option value="user">Kullanıcı</option>
                              <option value="admin">Admin</option>
                              <option value="yonetici">Yönetici</option>
                            </select>

                            <button
                              onClick={() => handleSaveRole(u.id)}
                              disabled={savingRoleId === u.id}
                              title="Seçilen rolü veritabanına kaydet"
                              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                                selectedRoles[u.id] !== undefined && selectedRoles[u.id] !== u.role
                                  ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400'
                                  : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-750'
                              }`}
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{savingRoleId === u.id ? 'Kaydediliyor...' : 'Kaydet'}</span>
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-black uppercase border ${
                              u.role === 'yonetici'
                                ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                                : u.role === 'admin'
                                ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                                : 'bg-slate-800/80 text-slate-300 border-slate-700'
                            }`}
                          >
                            {u.role === 'yonetici' ? 'Yönetici' : u.role === 'admin' ? 'Admin' : 'Kullanıcı'}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-black text-emerald-400">
                          {formatCurrency(u.balance)}
                        </div>
                        {(u.advertiserBalance ?? 0) > 0 && (
                          <div className="text-[10px] font-bold text-teal-400">
                            Görev Ver: {formatCurrency(u.advertiserBalance || 0)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {u.isBanned ? (
                          <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-300 text-[10px] font-bold border border-red-500/30">
                            Engelli (Banlı)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 text-[10px] font-bold">
                            Aktif
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          onClick={() => setBalanceModalUser(u)}
                          className="py-1 px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-semibold text-[11px] border border-emerald-500/30 transition cursor-pointer"
                        >
                          + Bakiye Ekle
                        </button>

                        <button
                          onClick={() => {
                            setRoleModalUser(u);
                            setRoleModalSelection(selectedRoles[u.id] || u.role);
                          }}
                          className="py-1 px-2.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 font-semibold text-[11px] border border-purple-500/30 transition cursor-pointer"
                        >
                          Rol Yönet
                        </button>

                        {u.isBanned ? (
                          <button
                            onClick={() => handleUnbanUser(u.id)}
                            className="py-1 px-2.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold transition cursor-pointer"
                          >
                            Engeli Kaldır
                          </button>
                        ) : (
                          <button
                            onClick={() => setBanModalUser(u)}
                            className="py-1 px-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-[11px] font-semibold border border-red-500/30 transition cursor-pointer"
                          >
                            Banla
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================== REJECT REASON MODAL ===================== */}
      {rejectReasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-red-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <span>Red Gerekçesi Giriniz</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Kullanıcıya gösterilecek olan ret nedenini yazınız.
            </p>

            <textarea
              rows={3}
              required
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              placeholder="Örn: Görev koşulları eksik yapılmış veya ekran görüntüsü geçersiz..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl text-xs text-white placeholder-slate-500 mb-4"
            />

            <div className="flex items-center gap-3">
              <button
                onClick={() => setRejectReasonModal(null)}
                className="flex-1 py-2 px-4 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
              >
                İptal
              </button>
              <button
                onClick={() => {
                  if (rejectReasonModal.type === 'submission') handleRejectSubmission();
                  else if (rejectReasonModal.type === 'deposit') handleRejectDeposit();
                  else if (rejectReasonModal.type === 'account') handleRejectAccount();
                  else if (rejectReasonModal.type === 'withdrawal') handleRejectWithdrawal();
                  else if (rejectReasonModal.type === 'team') handleRejectTeam();
                }}
                disabled={!reasonInput.trim()}
                className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl disabled:opacity-50"
              >
                Reddetmeyi Onayla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TASK CREATE / EDIT MODAL ===================== */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl my-8">
            <h2 className="text-base font-bold text-white mb-4">
              {editingTask ? 'Görevi Düzenle' : 'Yeni Görev Ekle'}
            </h2>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1">Görev Başlığı *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Örn: Instagram Hesabımızı Takip Et"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">Açıklama *</label>
                <textarea
                  rows={2}
                  required
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Kullanıcının yapması gereken adım..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Platform *</label>
                  <select
                    value={taskPlatform}
                    onChange={(e) => setTaskPlatform(e.target.value as SocialPlatform)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                    <option value="facebook">Facebook</option>
                    <option value="google">Google</option>
                    <option value="twitter">Twitter (X)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Ödül (TL) *</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={taskReward}
                    onChange={(e) => setTaskReward(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Kontenjan (Adet) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={taskQuota}
                    onChange={(e) => setTaskQuota(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Görev Linki *</label>
                  <input
                    type="url"
                    required
                    value={taskUrl}
                    onChange={(e) => setTaskUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="flex-1 py-2.5 px-4 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/20"
                >
                  {editingTask ? 'Değişiklikleri Kaydet' : 'Görevi Yayınla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== ADD BALANCE MODAL ===================== */}
      {balanceModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">
              Bakiye Yükle: @{balanceModalUser.username}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Mevcut bakiye: {formatCurrency(balanceModalUser.balance)}
            </p>

            <form onSubmit={handleAddUserBalance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1">Eklenecek Tutar (TL) *</label>
                <input
                  type="number"
                  step="1"
                  required
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">İşlem Açıklaması *</label>
                <input
                  type="text"
                  required
                  value={balanceReason}
                  onChange={(e) => setBalanceReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBalanceModalUser(null)}
                  className="flex-1 py-2 px-4 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs"
                >
                  Bakiyeyi Yükle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== BAN USER MODAL ===================== */}
      {banModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-red-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <Ban className="w-5 h-5 text-red-400" />
              <span>Kullanıcıyı Engelle (Banla): @{banModalUser.username}</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Kullanıcının platforma erişimi engellenir ve giriş yaptığında uyarı modalı gösterilir.
            </p>

            <form onSubmit={handleBanUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1">Ban Süresi (Gün) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={banDurationDays}
                  onChange={(e) => setBanDurationDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">Ban Sebebi (Kullanıcıya Gösterilir) *</label>
                <textarea
                  rows={3}
                  required
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBanModalUser(null)}
                  className="flex-1 py-2 px-4 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs"
                >
                  Kullanıcıyı Engelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== ROLE MANAGEMENT MODAL ===================== */}
      {roleModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-purple-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-purple-400" />
              <span>Kullanıcı Rolü Belirle: @{roleModalUser.username}</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Kullanıcının platformdaki yetki düzeyini seçiniz ve <strong>Kaydet</strong> butonuna basınız.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveRole(roleModalUser.id, roleModalSelection);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Kullanıcı Bilgileri
                </label>
                <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">@{roleModalUser.username}</div>
                    <div className="text-[11px] text-slate-400">{roleModalUser.fullName} ({roleModalUser.email})</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-slate-800 text-slate-300 border border-slate-700">
                    Mevcut: {roleModalUser.role === 'yonetici' ? 'Yönetici' : roleModalUser.role === 'admin' ? 'Admin' : 'Kullanıcı'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Yeni Rol Seçiniz *
                </label>
                <div className="space-y-2">
                  {[
                    {
                      value: 'user' as UserRole,
                      title: 'Kullanıcı',
                      desc: 'Görevleri tamamlar, kazanç elde eder ve kendi görevlerini verir.',
                      badgeColor: 'text-slate-300 border-slate-700 bg-slate-800',
                    },
                    {
                      value: 'admin' as UserRole,
                      title: 'Admin',
                      desc: 'Kanıt onaylama, bakiye talebi kontrolü ve destek taleplerine yanıt verme yetkisi.',
                      badgeColor: 'text-blue-300 border-blue-500/30 bg-blue-500/10',
                    },
                    {
                      value: 'yonetici' as UserRole,
                      title: 'Yönetici (Süper Admin)',
                      desc: 'Görev oluşturma, kullanıcı banlama/rol verme ve tam sistem yönetimi.',
                      badgeColor: 'text-purple-300 border-purple-500/30 bg-purple-500/10',
                    },
                  ].map((r) => {
                    const isSelected = roleModalSelection === r.value;
                    return (
                      <label
                        key={r.value}
                        onClick={() => setRoleModalSelection(r.value)}
                        className={`p-3 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${
                          isSelected
                            ? 'bg-purple-950/40 border-purple-500/60 ring-1 ring-purple-500/40'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name="roleOption"
                          value={r.value}
                          checked={isSelected}
                          onChange={() => setRoleModalSelection(r.value)}
                          className="mt-1 text-purple-600 focus:ring-purple-500 bg-slate-900 border-slate-700"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{r.title}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${r.badgeColor}`}>
                              {r.value}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">{r.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRoleModalUser(null)}
                  className="flex-1 py-2.5 px-4 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-750 transition cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={savingRoleId === roleModalUser.id}
                  className="flex-1 py-2.5 px-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingRoleId === roleModalUser.id ? 'Kaydediliyor...' : 'Kaydet'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== APPROVE DEPOSIT CONFIRMATION MODAL ===================== */}
      {approveDepositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Bakiye Yükleme Talebini Onayla</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Ödeme kontrolünü tamamladıysanız tutarı kullanıcının <strong>Görev Ver Bakiyesine</strong> eklemek için onaylayınız.
            </p>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5 text-xs mb-5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Kullanıcı:</span>
                <span className="font-bold text-teal-400">@{approveDepositModal.username} ({approveDepositModal.fullName})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Yüklenecek Tutar:</span>
                <span className="font-black text-emerald-400 text-sm">{formatCurrency(approveDepositModal.amount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Ödeme Yöntemi:</span>
                <span className="text-white font-medium">{approveDepositModal.paymentMethod} ({approveDepositModal.bankName})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Talep Tarihi:</span>
                <span className="text-slate-300">{formatDate(approveDepositModal.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-850 text-[11px]">
                <span className="text-slate-500">Hedef IBAN:</span>
                <span className="font-mono text-slate-400">{approveDepositModal.iban}</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 text-xs text-emerald-300/90 mb-5 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Onayladığınızda <strong>+{formatCurrency(approveDepositModal.amount)}</strong> kullanıcının Görev Ver bakiyesine kalıcı olarak yansıtılacak ve işlem kaydı oluşturulacaktır.
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setApproveDepositModal(null)}
                className="flex-1 py-2.5 px-4 bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-750 transition cursor-pointer"
              >
                İptal
              </button>
              <button
                type="button"
                disabled={processingDepositId === approveDepositModal.id}
                onClick={() => executeApproveDeposit(approveDepositModal.id)}
                className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {processingDepositId === approveDepositModal.id
                    ? 'Onaylanıyor...'
                    : `Ödemeyi Onayla (+${formatCurrency(approveDepositModal.amount)})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Lightbox */}
      <ImagePreviewModal
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        imageUrl={previewImage}
        title="Ekran Görüntüsü / Kanıt İnceleme"
      />
    </div>
  );
};
