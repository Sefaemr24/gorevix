import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  User,
  SocialAccount,
  Task,
  TaskSubmission,
  BalanceLog,
  WithdrawalRequest,
  DepositRequest,
  SupportTicket,
  TeamApplication,
  TeamMessage,
  AppNotification,
} from '../src/types';

export interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // userId -> hashedPassword
  sessions: Record<string, string>; // token -> userId
  socialAccounts: SocialAccount[];
  tasks: Task[];
  submissions: TaskSubmission[];
  balanceLogs: BalanceLog[];
  withdrawals: WithdrawalRequest[];
  depositRequests: DepositRequest[];
  supportTickets: SupportTicket[];
  teamApplications: TeamApplication[];
  teamMessages: TeamMessage[];
  notifications: AppNotification[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_gorev_kazan_secure_salt_2026').digest('hex');
}

function getInitialTasks(): Task[] {
  return [
    {
      id: 'task_1',
      title: 'Instagram Sayfamızı Takip Et & Son Gönderiyi Beğen',
      description: 'Resmi Instagram hesabımızı takip edin, son 3 gönderiyi beğenin ve ekran görüntüsünü yükleyin.',
      platform: 'instagram',
      taskUrl: 'https://instagram.com/gorevkazan_resmi',
      reward: 7.50,
      quotaLimit: 500,
      quotaUsed: 42,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task_2',
      title: 'TikTok Tanıtım Videosunu Beğen & Kaydet',
      description: 'TikTok üzerinde yayınlanan güncel görev tanıtım videosunu sonuna kadar izleyip beğenin ve favorilere ekleyin.',
      platform: 'tiktok',
      taskUrl: 'https://tiktok.com/@gorevkazan',
      reward: 6.00,
      quotaLimit: 300,
      quotaUsed: 88,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task_3',
      title: 'YouTube Kanalına Abone Ol & Çanı Aç',
      description: 'YouTube kanalımıza abone olun, tüm bildirimleri açın ve abone olunduğunu gösteren ekran görüntüsü gönderin.',
      platform: 'youtube',
      taskUrl: 'https://youtube.com/@gorevkazan_official',
      reward: 9.00,
      quotaLimit: 400,
      quotaUsed: 115,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task_4',
      title: 'Google Haritalar İşletme İncelemesi',
      description: 'Google Haritalar üzerindeki partner işletmeye 5 yıldızlı pozitif bir inceleme yazın ve ekran görüntüsünü iletin.',
      platform: 'google',
      taskUrl: 'https://maps.google.com/?q=gorevkazan_partner',
      reward: 12.50,
      quotaLimit: 200,
      quotaUsed: 64,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task_5',
      title: 'Twitter (X) Gönderisini Yeniden Paylaş (Retweet)',
      description: 'Twitter hesabımızdaki sabitlenmiş duyuru tweetini retweet yapın ve beğenin.',
      platform: 'twitter',
      taskUrl: 'https://x.com/gorevkazan_app',
      reward: 5.50,
      quotaLimit: 350,
      quotaUsed: 30,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task_6',
      title: 'Facebook Sayfa Beğenisi ve Tavsiye',
      description: 'Facebook topluluk sayfamızı beğenin ve sayfayı arkadaşlarınıza tavsiye eden kısa bir yorum bırakın.',
      platform: 'facebook',
      taskUrl: 'https://facebook.com/gorevkazan.topluluk',
      reward: 6.50,
      quotaLimit: 250,
      quotaUsed: 19,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

class Database {
  private data: DatabaseSchema = {
    users: [],
    passwords: {},
    sessions: {},
    socialAccounts: [],
    tasks: [],
    submissions: [],
    balanceLogs: [],
    withdrawals: [],
    depositRequests: [],
    supportTickets: [],
    teamApplications: [],
    teamMessages: [],
    notifications: [],
  };

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure all arrays exist
        if (!this.data.users) this.data.users = [];
        if (!this.data.passwords) this.data.passwords = {};
        if (!this.data.sessions) this.data.sessions = {};
        if (!this.data.socialAccounts) this.data.socialAccounts = [];
        if (!this.data.tasks || this.data.tasks.length === 0) this.data.tasks = getInitialTasks();
        if (!this.data.submissions) this.data.submissions = [];
        if (!this.data.balanceLogs) this.data.balanceLogs = [];
        if (!this.data.withdrawals) this.data.withdrawals = [];
        if (!this.data.depositRequests) this.data.depositRequests = [];
        if (!this.data.supportTickets) this.data.supportTickets = [];
        if (!this.data.teamApplications) this.data.teamApplications = [];
        if (!this.data.teamMessages) this.data.teamMessages = [];
        if (!this.data.notifications) this.data.notifications = [];

        // Ensure users have advertiserBalance and themeColor
        for (const u of this.data.users) {
          if (u.advertiserBalance === undefined) {
            u.advertiserBalance = 0;
          }
          if (!u.themeColor) {
            u.themeColor = 'emerald';
          }
        }
      } catch (err) {
        console.error('Failed to parse database.json, initializing fresh store:', err);
        this.seedInitialData();
      }
    } else {
      this.seedInitialData();
    }
  }

  private seedInitialData() {
    this.data = {
      users: [],
      passwords: {},
      sessions: {},
      socialAccounts: [],
      tasks: getInitialTasks(),
      submissions: [],
      balanceLogs: [],
      withdrawals: [],
      depositRequests: [],
      supportTickets: [],
      teamApplications: [],
      teamMessages: [
        {
          id: 'msg_init_1',
          userId: 'system_admin',
          username: 'GorevKazanLideri',
          message: 'GörevKazan Ekip Sohbetine hoş geldiniz! Birlikte kazanmaya ve büyümeye devam ediyoruz.',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        }
      ],
      notifications: [],
    };
    this.save();
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save database to disk:', err);
    }
  }

  public getData(): DatabaseSchema {
    return this.data;
  }
}

export const db = new Database();
