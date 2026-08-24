export type SocialPlatform = 'instagram' | 'tiktok' | 'youtube' | 'facebook' | 'google' | 'twitter';

export type UserRole = 'user' | 'admin' | 'yonetici';

export type ThemeColorPalette = 'emerald' | 'blue' | 'violet' | 'amber' | 'rose' | 'cyan';

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  balance: number; // Normal user earning balance
  advertiserBalance: number; // Dedicated "Görev Ver" advertiser balance
  themeColor?: ThemeColorPalette; // Custom user theme palette preference
  isBanned: boolean;
  banReason?: string;
  banExpiresAt?: string | null; // null or undefined means permanent if isBanned=true
  isTeamMember: boolean;
  teamStatus: 'none' | 'pending' | 'approved' | 'rejected';
  teamAppliedAt?: string;
  createdAt: string;
}

export interface SocialAccount {
  id: string;
  userId: string;
  username: string; // user's app username
  platform: SocialPlatform;
  accountUsername: string; // e.g. @ahmet_yilmaz
  profilePhotoUrl: string; // image / screenshot base64 or link
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  platform: SocialPlatform;
  taskUrl: string;
  reward: number; // in TL (TRY)
  quotaLimit: number;
  quotaUsed: number;
  isActive: boolean;
  createdAt: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  platform: SocialPlatform;
  taskUrl: string;
  reward: number;
  userId: string;
  username: string;
  proofImage: string;
  proofNote?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface BalanceLog {
  id: string;
  userId: string;
  username: string;
  previousBalance: number;
  amountAdded: number;
  newBalance: number;
  adminId: string;
  adminUsername: string;
  description: string;
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  amount: number;
  iban: string;
  fullName: string;
  bankName: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  rejectionReason?: string;
  createdAt: string;
  processedAt?: string;
}

export interface SupportMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  username: string;
  subject: string;
  category: string;
  status: 'open' | 'answered' | 'closed';
  createdAt: string;
  updatedAt: string;
  messages: SupportMessage[];
}

export interface TeamApplication {
  id: string;
  userId: string;
  username: string;
  fullName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface TeamMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  replyTo?: {
    id: string;
    username: string;
    message: string;
  };
  createdAt: string;
}

export interface DepositRequest {
  id: string;
  userId: string;
  username: string;
  fullName: string;
  amount: number;
  paymentMethod: 'Banka Havalesi';
  receiverName: string;
  iban: string;
  bankName: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  processedAt?: string;
  approvedBy?: string;
  approvedByUsername?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'deposit' | 'withdrawal' | 'task_submission' | 'account' | 'team' | 'balance' | 'support' | 'system';
  title: string;
  message: string;
  status: 'approved' | 'rejected' | 'info' | 'pending';
  amount?: number;
  relatedId?: string;
  isRead: boolean;
  createdAt: string;
}

export type ActiveTab =
  | 'home'
  | 'tasks'
  | 'create_task'
  | 'proofs'
  | 'accounts'
  | 'team'
  | 'balance'
  | 'withdraw'
  | 'profile'
  | 'support';

export type AdminTab =
  | 'proofs'
  | 'deposits'
  | 'accounts'
  | 'team'
  | 'tasks'
  | 'withdrawals'
  | 'support'
  | 'users';
