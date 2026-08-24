import type {
  User,
  SocialAccount,
  Task,
  TaskSubmission,
  BalanceLog,
  WithdrawalRequest,
  DepositRequest,
  SupportTicket,
  TeamMessage,
  TeamApplication,
  AppNotification,
  ThemeColorPalette,
} from '../types';

const TOKEN_KEY = 'gorevkazan_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function removeStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({ error: 'Sunucu yanıtı okunamadı.' }));

  if (!response.ok) {
    const err = new Error(data.error || 'Bir hata oluştu.') as any;
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data as T;
}

export const api = {
  // Auth
  register: (body: { username: string; email: string; password: string; fullName: string; phone: string }) =>
    request<{ message: string; token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { identifier: string; password: string }) =>
    request<{ message: string; token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getMe: () => request<{ user: User }>('/api/auth/me'),
  getCurrentUser: () => request<{ user: User }>('/api/auth/me'),

  logout: () =>
    request<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    }),

  updateProfile: (body: { fullName?: string; themeColor?: ThemeColorPalette }) =>
    request<{ message: string; user: User }>('/api/profile/update', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateTheme: (themeColor: ThemeColorPalette) =>
    request<{ message: string; user: User }>('/api/profile/theme', {
      method: 'POST',
      body: JSON.stringify({ themeColor }),
    }),

  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<{ message: string }>('/api/profile/change-password', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Social Accounts
  getMyAccounts: () => request<{ accounts: SocialAccount[] }>('/api/accounts/my'),

  addAccount: (body: { platform: string; accountUsername: string; profilePhotoUrl: string }) =>
    request<{ message: string; account: SocialAccount }>('/api/accounts/add', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteAccount: (id: string) =>
    request<{ message: string }>(`/api/accounts/${id}`, {
      method: 'DELETE',
    }),

  // Tasks & Submissions
  getTasks: () => request<{ tasks: Task[]; approvedPlatforms: string[] }>('/api/tasks'),

  submitTaskProof: (taskId: string, body: { proofImage: string; proofNote?: string }) =>
    request<{ message: string; submission: TaskSubmission }>(`/api/tasks/${taskId}/submit`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getMySubmissions: () => request<{ submissions: TaskSubmission[] }>('/api/submissions/my'),

  // Balance & Withdrawals
  getBalanceSummary: () =>
    request<{
      balance: number;
      totalEarnedFromTasks: number;
      approvedTaskCount: number;
      balanceLogs: BalanceLog[];
      withdrawals: WithdrawalRequest[];
    }>('/api/balance/summary'),

  createWithdrawal: (body: { amount: number; iban: string; fullName: string; bankName: string }) =>
    request<{ message: string; withdrawal: WithdrawalRequest; newBalance: number }>('/api/withdrawals/create', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getMyWithdrawals: () => request<{ withdrawals: WithdrawalRequest[] }>('/api/withdrawals/my'),

  // Support
  getMyTickets: () => request<{ tickets: SupportTicket[] }>('/api/support/my'),

  createTicket: (body: { subject: string; category: string; message: string }) =>
    request<{ message: string; ticket: SupportTicket }>('/api/support/create', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  sendTicketMessage: (ticketId: string, message: string) =>
    request<{ message: string; ticket: SupportTicket }>(`/api/support/${ticketId}/message`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  // Team
  getTeamInfo: () =>
    request<{ teamMemberCount: number; isTeamMember: boolean; teamStatus: 'none' | 'pending' | 'approved' | 'rejected' }>('/api/team/info'),

  applyForTeam: () =>
    request<{ message: string; teamStatus: string }>('/api/team/apply', {
      method: 'POST',
    }),

  getTeamMessages: () => request<{ messages: TeamMessage[] }>('/api/team/messages'),

  sendTeamMessage: (body: { message: string; replyTo?: { id: string; username: string; message: string } }) =>
    request<{ message: string; teamMessage: TeamMessage }>('/api/team/messages', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Admin Endpoints
  getAdminStats: () =>
    request<{
      pendingSubmissionsCount: number;
      pendingSocialAccountsCount: number;
      openSupportTicketsCount: number;
      pendingTeamAppsCount: number;
      pendingWithdrawalsCount: number;
      totalUsersCount: number;
      activeTasksCount: number;
    }>('/api/admin/stats'),

  getAdminSubmissions: () => request<{ submissions: TaskSubmission[] }>('/api/admin/submissions'),

  reviewSubmission: (id: string, body: { action: 'approve' | 'reject'; rejectionReason?: string }) =>
    request<{ message: string; submission: TaskSubmission }>(`/api/admin/submissions/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getAdminSocialAccounts: () => request<{ accounts: SocialAccount[] }>('/api/admin/social-accounts'),

  reviewSocialAccount: (id: string, body: { action: 'approve' | 'reject'; rejectionReason?: string }) =>
    request<{ message: string; account: SocialAccount }>(`/api/admin/social-accounts/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getAdminSupport: () => request<{ tickets: SupportTicket[] }>('/api/admin/support'),

  replyAdminSupport: (id: string, message: string) =>
    request<{ message: string; ticket: SupportTicket }>(`/api/admin/support/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  setTicketStatus: (id: string, status: 'open' | 'answered' | 'closed') =>
    request<{ message: string; ticket: SupportTicket }>(`/api/admin/support/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  // Yönetici only
  getAdminUsers: () =>
    request<{
      users: (User & { submissionsCount: number; approvedSubmissionsCount: number; accountsCount: number })[];
    }>('/api/admin/users'),

  banUser: (id: string, body: { banReason: string; duration: string }) =>
    request<{ message: string; user: User }>(`/api/admin/users/${id}/ban`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  unbanUser: (id: string) =>
    request<{ message: string; user: User }>(`/api/admin/users/${id}/unban`, {
      method: 'POST',
    }),

  addBalanceToUser: (id: string, body: { amount: number; description: string }) =>
    request<{ message: string; log: BalanceLog; user: User }>(`/api/admin/users/${id}/add-balance`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateUserRole: (id: string, role: string) =>
    request<{ message: string; user: User }>(`/api/admin/users/${id}/update-role`, {
      method: 'POST',
      body: JSON.stringify({ role }),
    }),

  getAdminBalanceLogs: () => request<{ logs: BalanceLog[] }>('/api/admin/balance-logs'),

  getAdminWithdrawals: () => request<{ withdrawals: WithdrawalRequest[] }>('/api/admin/withdrawals'),

  reviewWithdrawal: (id: string, body: { action: 'complete' | 'reject'; rejectionReason?: string }) =>
    request<{ message: string; withdrawal: WithdrawalRequest }>(`/api/admin/withdrawals/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getAdminTeamApplications: () => request<{ applications: TeamApplication[] }>('/api/admin/team-applications'),

  reviewTeamApplication: (id: string, action: 'approve' | 'reject') =>
    request<{ message: string; application: TeamApplication }>(`/api/admin/team-applications/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  removeTeamMember: (userId: string) =>
    request<{ message: string }>(`/api/admin/team-members/${userId}/remove`, {
      method: 'POST',
    }),

  // Admin aliases and helpers
  adminGetSubmissions: () => request<{ submissions: TaskSubmission[] }>('/api/admin/submissions'),
  adminGetAccounts: () => request<{ accounts: SocialAccount[] }>('/api/admin/social-accounts'),
  adminGetTeamMembers: () =>
    request<{ teamMembers: { user: User; application?: TeamApplication }[] }>('/api/admin/users').then((res: any) => ({
      teamMembers: (res.users || [])
        .filter((u: User) => u.isTeamMember || u.teamStatus === 'pending')
        .map((u: User) => ({
          user: u,
        })),
    })),
  adminGetTasks: () => request<{ tasks: Task[] }>('/api/admin/tasks'),
  adminGetWithdrawals: () => request<{ withdrawals: WithdrawalRequest[] }>('/api/admin/withdrawals'),
  adminGetTickets: () => request<{ tickets: SupportTicket[] }>('/api/admin/support'),
  adminGetUsers: () =>
    request<{
      users: (User & { submissionsCount: number; approvedSubmissionsCount: number; accountsCount: number })[];
    }>('/api/admin/users'),

  adminApproveSubmission: (id: string) =>
    request<{ message: string; submission: TaskSubmission }>(`/api/admin/submissions/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'approve' }),
    }),
  adminRejectSubmission: (id: string, rejectionReason: string) =>
    request<{ message: string; submission: TaskSubmission }>(`/api/admin/submissions/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'reject', rejectionReason }),
    }),

  adminApproveAccount: (id: string) =>
    request<{ message: string; account: SocialAccount }>(`/api/admin/social-accounts/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'approve' }),
    }),
  adminRejectAccount: (id: string, rejectionReason: string) =>
    request<{ message: string; account: SocialAccount }>(`/api/admin/social-accounts/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'reject', rejectionReason }),
    }),

  adminApproveTeamMember: (userId: string) =>
    request<{ applications: TeamApplication[] }>('/api/admin/team-applications').then(async (res) => {
      const app = res.applications.find((a) => a.userId === userId && a.status === 'pending');
      if (app) {
        return request(`/api/admin/team-applications/${app.id}/review`, {
          method: 'POST',
          body: JSON.stringify({ action: 'approve' }),
        });
      }
      return { message: 'Onaylandı' };
    }),

  adminRejectTeamMember: (userId: string) =>
    request<{ applications: TeamApplication[] }>('/api/admin/team-applications').then(async (res) => {
      const app = res.applications.find((a) => a.userId === userId && a.status === 'pending');
      if (app) {
        return request(`/api/admin/team-applications/${app.id}/review`, {
          method: 'POST',
          body: JSON.stringify({ action: 'reject' }),
        });
      }
      return { message: 'Reddedildi' };
    }),

  adminRemoveTeamMember: (userId: string) =>
    request<{ message: string }>(`/api/admin/team-members/${userId}/remove`, {
      method: 'POST',
    }),

  adminCreateTask: (body: {
    title: string;
    description: string;
    platform: string;
    taskUrl: string;
    reward: number;
    quotaLimit: number;
  }) =>
    request<{ message: string; task: Task }>('/api/admin/tasks/create', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  adminUpdateTask: (id: string, body: Partial<Task>) =>
    request<{ message: string; task: Task }>(`/api/admin/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  adminDeleteTask: (id: string) =>
    request<{ message: string }>(`/api/admin/tasks/${id}`, {
      method: 'DELETE',
    }),

  adminCompleteWithdrawal: (id: string) =>
    request<{ message: string; withdrawal: WithdrawalRequest }>(`/api/admin/withdrawals/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'complete' }),
    }),

  adminRejectWithdrawal: (id: string, rejectionReason: string) =>
    request<{ message: string; withdrawal: WithdrawalRequest }>(`/api/admin/withdrawals/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ action: 'reject', rejectionReason }),
    }),

  adminReplyTicket: (id: string, message: string) =>
    request<{ message: string; ticket: SupportTicket }>(`/api/admin/support/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  adminAddUserBalance: (id: string, amount: number, description: string) =>
    request<{ message: string; log: BalanceLog; user: User }>(`/api/admin/users/${id}/add-balance`, {
      method: 'POST',
      body: JSON.stringify({ amount, description }),
    }),

  adminBanUser: (id: string, banReason: string, durationDays: number) => {
    let duration = 'permanent';
    if (durationDays === 1) duration = '1d';
    else if (durationDays === 3) duration = '3d';
    else if (durationDays === 7) duration = '7d';
    else if (durationDays === 30) duration = '30d';

    return request<{ message: string; user: User }>(`/api/admin/users/${id}/ban`, {
      method: 'POST',
      body: JSON.stringify({ banReason, duration }),
    });
  },

  adminUnbanUser: (id: string) =>
    request<{ message: string; user: User }>(`/api/admin/users/${id}/unban`, {
      method: 'POST',
    }),

  adminUpdateUserRole: (id: string, role: string) =>
    request<{ message: string; user: User }>(`/api/admin/users/${id}/update-role`, {
      method: 'POST',
      body: JSON.stringify({ role }),
    }),

  // Deposit & Advertiser
  createDepositRequest: (body: { amount: number }) =>
    request<{ message: string; deposit: DepositRequest }>('/api/deposits/create', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getMyDeposits: () =>
    request<{ deposits: DepositRequest[]; advertiserBalance: number }>('/api/deposits/my'),

  createAdvertiserTask: (body: {
    title: string;
    description: string;
    platform: string;
    taskUrl: string;
    reward: number;
    quotaLimit: number;
  }) =>
    request<{ message: string; task: Task; remainingAdvertiserBalance: number }>('/api/advertiser/tasks/create', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  adminGetDeposits: () => request<{ deposits: DepositRequest[] }>('/api/admin/deposits'),

  adminReviewDeposit: (id: string, body: { action: 'approve' | 'reject'; rejectionReason?: string }) =>
    request<{ message: string; deposit: DepositRequest; user?: User }>(`/api/admin/deposits/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Notifications
  getNotifications: () =>
    request<{ notifications: AppNotification[]; unreadCount: number }>('/api/notifications'),

  markNotificationRead: (id?: string) =>
    request<{ success: boolean; unreadCount: number }>('/api/notifications/mark-read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }),

  markAllNotificationsRead: () =>
    request<{ success: boolean; unreadCount: number }>('/api/notifications/mark-all-read', {
      method: 'POST',
    }),

  deleteNotification: (id: string) =>
    request<{ success: boolean; unreadCount: number }>(`/api/notifications/${id}`, {
      method: 'DELETE',
    }),

  clearAllNotifications: () =>
    request<{ success: boolean; unreadCount: number }>('/api/notifications/clear-all', {
      method: 'DELETE',
    }),
};
