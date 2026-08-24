import { Router } from 'express';
import crypto from 'crypto';
import { db, hashPassword } from './db';
import {
  authenticateUser,
  requireAdminOrYonetici,
  requireYonetici,
  generateToken,
  type AuthenticatedRequest,
} from './auth';
import type {
  User,
  SocialAccount,
  Task,
  TaskSubmission,
  BalanceLog,
  WithdrawalRequest,
  DepositRequest,
  SupportTicket,
  SupportMessage,
  TeamApplication,
  TeamMessage,
  SocialPlatform,
  UserRole,
  AppNotification,
} from '../src/types';

export const apiRouter = Router();

export function addUserNotification(params: {
  userId: string;
  type: AppNotification['type'];
  title: string;
  message: string;
  status?: AppNotification['status'];
  amount?: number;
  relatedId?: string;
}): AppNotification {
  const data = db.getData();
  if (!data.notifications) {
    data.notifications = [];
  }

  const notif: AppNotification = {
    id: 'notif_' + crypto.randomBytes(8).toString('hex'),
    userId: params.userId,
    type: params.type,
    title: params.title,
    message: params.message,
    status: params.status || 'info',
    amount: params.amount,
    relatedId: params.relatedId,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  data.notifications.unshift(notif);
  return notif;
}

// ==========================================
// 1. AUTHENTICATION (NO DEMO LOGINS)
// ==========================================

apiRouter.post('/auth/register', (req, res) => {
  const { username, email, password, fullName, phone } = req.body;

  if (!username || !email || !password || !fullName || !phone) {
    return res.status(400).json({ error: 'Lütfen tüm alanları eksiksiz doldurunuz.' });
  }

  const cleanUsername = String(username).trim().toLowerCase();
  const cleanEmail = String(email).trim().toLowerCase();

  if (cleanUsername.length < 3) {
    return res.status(400).json({ error: 'Kullanıcı adı en az 3 karakter olmalıdır.' });
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
    return res.status(400).json({ error: 'Kullanıcı adı sadece harf, rakam ve alt çizgi içerebilir.' });
  }
  if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
    return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi giriniz.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Şifre en az 6 karakter olmalıdır.' });
  }

  const data = db.getData();

  if (data.users.some((u) => u.username.toLowerCase() === cleanUsername)) {
    return res.status(400).json({ error: 'Bu kullanıcı adı zaten kullanılmaktadır.' });
  }

  if (data.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ error: 'Bu e-posta adresi ile zaten kayıtlı bir hesap var.' });
  }

  const userId = 'usr_' + crypto.randomBytes(8).toString('hex');
  
  // If this is the very first registered user in the entire database, make them 'yonetici' so owner has full control
  const isFirstUser = data.users.length === 0;
  const role: UserRole = isFirstUser ? 'yonetici' : 'user';

  const newUser: User = {
    id: userId,
    username: cleanUsername,
    email: cleanEmail,
    fullName: String(fullName).trim(),
    phone: String(phone).trim(),
    role: role,
    balance: 0,
    advertiserBalance: 0,
    themeColor: 'emerald',
    isBanned: false,
    isTeamMember: false,
    teamStatus: 'none',
    createdAt: new Date().toISOString(),
  };

  data.users.push(newUser);
  data.passwords[userId] = hashPassword(password);

  const token = generateToken();
  data.sessions[token] = userId;

  db.save();

  return res.status(201).json({
    message: 'Kayıt başarılı.',
    token,
    user: newUser,
  });
});

apiRouter.post('/auth/login', (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Lütfen kullanıcı adı/e-posta ve şifrenizi giriniz.' });
  }

  const cleanIdentifier = String(identifier).trim().toLowerCase();
  const data = db.getData();

  const user = data.users.find(
    (u) => u.username.toLowerCase() === cleanIdentifier || u.email.toLowerCase() === cleanIdentifier
  );

  if (!user) {
    return res.status(401).json({ error: 'Kullanıcı adı/e-posta veya şifre hatalı.' });
  }

  const hashed = hashPassword(password);
  if (data.passwords[user.id] !== hashed) {
    return res.status(401).json({ error: 'Kullanıcı adı/e-posta veya şifre hatalı.' });
  }

  // Check ban status
  if (user.isBanned) {
    if (user.banExpiresAt && new Date(user.banExpiresAt).getTime() <= Date.now()) {
      user.isBanned = false;
      user.banReason = undefined;
      user.banExpiresAt = undefined;
      db.save();
    } else {
      let banMessage = 'Hesabınız Banlandı';
      return res.status(403).json({
        error: banMessage,
        isBanned: true,
        banReason: user.banReason || 'Yönetici tarafından askıya alındı.',
        banExpiresAt: user.banExpiresAt,
      });
    }
  }

  const token = generateToken();
  data.sessions[token] = user.id;
  db.save();

  return res.json({
    message: 'Giriş başarılı.',
    token,
    user,
  });
});

apiRouter.get('/auth/me', authenticateUser, (req: AuthenticatedRequest, res) => {
  return res.json({ user: req.user });
});

apiRouter.post('/auth/logout', authenticateUser, (req: AuthenticatedRequest, res) => {
  const token = req.token;
  if (token) {
    const data = db.getData();
    delete data.sessions[token];
    db.save();
  }
  return res.json({ message: 'Çıkış yapıldı.' });
});

// Update profile info (fullName and themeColor)
apiRouter.post('/profile/update', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { fullName, themeColor } = req.body;
  const user = req.user!;
  
  if (fullName !== undefined) {
    if (!String(fullName).trim()) {
      return res.status(400).json({ error: 'Ad Soyad alanı boş bırakılamaz.' });
    }
    user.fullName = String(fullName).trim();
  }

  if (themeColor !== undefined) {
    const validColors = ['emerald', 'blue', 'violet', 'amber', 'rose', 'cyan'];
    if (validColors.includes(themeColor)) {
      user.themeColor = themeColor;
    }
  }

  db.save();
  return res.json({ message: 'Profil bilgileriniz başarıyla güncellendi.', user });
});

// Update theme preference
apiRouter.post('/profile/theme', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { themeColor } = req.body;
  const validColors = ['emerald', 'blue', 'violet', 'amber', 'rose', 'cyan'];
  
  if (!validColors.includes(themeColor)) {
    return res.status(400).json({ error: 'Geçersiz tema renk paleti.' });
  }

  const user = req.user!;
  user.themeColor = themeColor;
  db.save();

  return res.json({ message: 'Tema rengi tercihiniz başarıyla kaydedildi.', user });
});

// Update password
apiRouter.post('/profile/change-password', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Mevcut şifre ve yeni şifre gereklidir.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Yeni şifre en az 6 karakter olmalıdır.' });
  }

  const data = db.getData();
  const hashedCurrent = hashPassword(currentPassword);
  if (data.passwords[req.user!.id] !== hashedCurrent) {
    return res.status(400).json({ error: 'Mevcut şifreniz hatalı.' });
  }

  data.passwords[req.user!.id] = hashPassword(newPassword);
  db.save();

  return res.json({ message: 'Şifreniz başarıyla değiştirildi.' });
});

// ==========================================
// 2. SOCIAL ACCOUNTS (HESAPLARIM)
// ==========================================

apiRouter.get('/accounts/my', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const myAccounts = data.socialAccounts.filter((a) => a.userId === req.user!.id);
  return res.json({ accounts: myAccounts });
});

apiRouter.post('/accounts/add', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { platform, accountUsername, profilePhotoUrl } = req.body;

  const validPlatforms: SocialPlatform[] = ['instagram', 'tiktok', 'youtube', 'facebook', 'google', 'twitter'];
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ error: 'Geçersiz sosyal medya platformu.' });
  }

  if (!accountUsername || !accountUsername.trim()) {
    return res.status(400).json({ error: 'Lütfen kullanıcı adınızı veya profil linkinizi giriniz.' });
  }

  if (!profilePhotoUrl) {
    return res.status(400).json({ error: 'Lütfen profilinizi doğrulayan ekran görüntüsü veya fotoğraf yükleyiniz.' });
  }

  const data = db.getData();

  // Rule: Her platform için kullanıcı sadece 1 hesap ekleyebilir!
  const existing = data.socialAccounts.find((a) => a.userId === req.user!.id && a.platform === platform);
  if (existing) {
    return res.status(400).json({
      error: 'Bu platform için zaten kayıtlı bir hesabınız bulunmaktadır. Her platform için sadece 1 hesap ekleyebilirsiniz.',
    });
  }

  const newAccount: SocialAccount = {
    id: 'acc_' + crypto.randomBytes(8).toString('hex'),
    userId: req.user!.id,
    username: req.user!.username,
    platform: platform as SocialPlatform,
    accountUsername: String(accountUsername).trim(),
    profilePhotoUrl: String(profilePhotoUrl),
    status: 'pending', // Otomatik "Onay Bekliyor"
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.socialAccounts.push(newAccount);
  db.save();

  return res.status(201).json({
    message: 'Sosyal medya hesabınız eklendi ve admin onayına gönderildi.',
    account: newAccount,
  });
});

apiRouter.delete('/accounts/:id', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const data = db.getData();
  const index = data.socialAccounts.findIndex((a) => a.id === id && a.userId === req.user!.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Hesap bulunamadı.' });
  }

  data.socialAccounts.splice(index, 1);
  db.save();

  return res.json({ message: 'Hesap silindi.' });
});

// ==========================================
// 3. TASKS & SUBMISSIONS (GÖREVLER & KANITLARIM)
// ==========================================

apiRouter.get('/tasks', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const userId = req.user!.id;

  // Find user's active submissions (pending or approved)
  const submittedTaskIds = new Set(
    data.submissions
      .filter((s) => s.userId === userId && (s.status === 'pending' || s.status === 'approved'))
      .map((s) => s.taskId)
  );

  // Find approved social platforms for current user
  const approvedPlatforms = data.socialAccounts
    .filter((a) => a.userId === userId && a.status === 'approved')
    .map((a) => a.platform);

  // Filter tasks: active, not submitted by user, remaining quota > 0
  const availableTasks = data.tasks.filter((t) => {
    if (!t.isActive) return false;
    if (submittedTaskIds.has(t.id)) return false;
    if (t.quotaUsed >= t.quotaLimit) return false;
    return true;
  });

  return res.json({
    tasks: availableTasks,
    approvedPlatforms,
  });
});

apiRouter.post('/tasks/:id/submit', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { proofImage, proofNote } = req.body;

  if (!proofImage) {
    return res.status(400).json({ error: 'Lütfen görevi yaptığınıza dair kanıt ekran görüntüsünü yükleyiniz.' });
  }

  const data = db.getData();
  const task = data.tasks.find((t) => t.id === id);
  if (!task || !task.isActive) {
    return res.status(404).json({ error: 'Görev bulunamadı veya artık aktif değil.' });
  }

  if (task.quotaUsed >= task.quotaLimit) {
    return res.status(400).json({ error: 'Bu görevin kontenjanı dolmuştur.' });
  }

  const userId = req.user!.id;

  // RULE: Hesap onaylanmadan kullanıcı o platformdaki görevleri yapamaz!
  const hasApprovedAccount = data.socialAccounts.some(
    (a) => a.userId === userId && a.platform === task.platform && a.status === 'approved'
  );

  if (!hasApprovedAccount) {
    return res.status(400).json({
      error: 'Bu görevi yapmak için önce Hesaplarım bölümünden sosyal medya hesabınızı ekleyip admin onayını beklemelisiniz.',
    });
  }

  // RULE: Bekleyen veya onaylanmış görevi tekrar yapamasın
  const existingSubmission = data.submissions.find(
    (s) => s.userId === userId && s.taskId === task.id && (s.status === 'pending' || s.status === 'approved')
  );

  if (existingSubmission) {
    return res.status(400).json({
      error: 'Bu görev için zaten bekleyen veya onaylanmış bir kanıtınız bulunmaktadır.',
    });
  }

  const newSubmission: TaskSubmission = {
    id: 'sub_' + crypto.randomBytes(8).toString('hex'),
    taskId: task.id,
    taskTitle: task.title,
    platform: task.platform,
    taskUrl: task.taskUrl,
    reward: task.reward,
    userId: userId,
    username: req.user!.username,
    proofImage: String(proofImage),
    proofNote: proofNote ? String(proofNote).trim() : undefined,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  data.submissions.push(newSubmission);
  db.save();

  return res.status(201).json({
    message: 'Görev kanıtınız başarıyla gönderildi ve onay sırasına alındı.',
    submission: newSubmission,
  });
});

apiRouter.get('/submissions/my', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const mySubmissions = data.submissions
    .filter((s) => s.userId === req.user!.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ submissions: mySubmissions });
});

// ==========================================
// 4. BALANCE & WITHDRAWALS (BAKİYE & ÇEKİM)
// ==========================================

apiRouter.get('/balance/summary', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const userId = req.user!.id;
  const user = data.users.find((u) => u.id === userId);

  const approvedSubmissions = data.submissions.filter((s) => s.userId === userId && s.status === 'approved');
  const totalEarnedFromTasks = approvedSubmissions.reduce((sum, s) => sum + s.reward, 0);

  const myLogs = data.balanceLogs
    .filter((l) => l.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const myWithdrawals = data.withdrawals
    .filter((w) => w.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({
    balance: user?.balance || 0,
    totalEarnedFromTasks,
    approvedTaskCount: approvedSubmissions.length,
    balanceLogs: myLogs,
    withdrawals: myWithdrawals,
  });
});

apiRouter.post('/withdrawals/create', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { amount, iban, fullName, bankName } = req.body;
  const numAmount = Number(amount);

  // Minimum çekim tutarı 200 TL kuralı
  if (!numAmount || isNaN(numAmount) || numAmount < 200) {
    return res.status(400).json({ error: 'Minimum para çekim tutarı 200 TL\'dir.' });
  }

  if (!iban || !fullName || !bankName) {
    return res.status(400).json({ error: 'Lütfen IBAN, Ad Soyad ve Banka adı alanlarını doldurunuz.' });
  }

  const cleanIban = String(iban).replace(/\s+/g, '').toUpperCase();
  if (cleanIban.length < 15) {
    return res.status(400).json({ error: 'Lütfen geçerli bir IBAN numarası giriniz.' });
  }

  const data = db.getData();
  const user = data.users.find((u) => u.id === req.user!.id);
  if (!user) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  if (user.balance < numAmount) {
    return res.status(400).json({
      error: `Yetersiz bakiye. Mevcut bakiyeniz: ${user.balance.toFixed(2)} TL, Talep edilen: ${numAmount.toFixed(2)} TL`,
    });
  }

  // Deduct balance atomically
  user.balance -= numAmount;

  const withdrawal: WithdrawalRequest = {
    id: 'wth_' + crypto.randomBytes(8).toString('hex'),
    userId: user.id,
    username: user.username,
    amount: numAmount,
    iban: cleanIban,
    fullName: String(fullName).trim(),
    bankName: String(bankName).trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  data.withdrawals.push(withdrawal);
  db.save();

  return res.status(201).json({
    message: 'Para çekme talebiniz alındı. Yönetici onayından sonra hesabınıza aktarılacaktır.',
    withdrawal,
    newBalance: user.balance,
  });
});

apiRouter.get('/withdrawals/my', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const myWithdrawals = data.withdrawals
    .filter((w) => w.userId === req.user!.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({ withdrawals: myWithdrawals });
});

// ==========================================
// 5. SUPPORT (DESTEK)
// ==========================================

apiRouter.get('/support/my', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const myTickets = data.supportTickets
    .filter((t) => t.userId === req.user!.id)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return res.json({ tickets: myTickets });
});

apiRouter.post('/support/create', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { subject, category, message } = req.body;

  if (!subject || !category || !message) {
    return res.status(400).json({ error: 'Lütfen konu, kategori ve mesaj alanlarını doldurunuz.' });
  }

  const data = db.getData();
  const ticketId = 'tck_' + crypto.randomBytes(8).toString('hex');
  const now = new Date().toISOString();

  const firstMsg: SupportMessage = {
    id: 'msg_' + crypto.randomBytes(6).toString('hex'),
    senderId: req.user!.id,
    senderName: req.user!.username,
    senderRole: req.user!.role,
    message: String(message).trim(),
    createdAt: now,
  };

  const newTicket: SupportTicket = {
    id: ticketId,
    userId: req.user!.id,
    username: req.user!.username,
    subject: String(subject).trim(),
    category: String(category).trim(),
    status: 'open',
    createdAt: now,
    updatedAt: now,
    messages: [firstMsg],
  };

  data.supportTickets.push(newTicket);
  db.save();

  return res.status(201).json({
    message: 'Destek talebiniz oluşturuldu.',
    ticket: newTicket,
  });
});

apiRouter.post('/support/:id/message', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Mesaj boş bırakılamaz.' });
  }

  const data = db.getData();
  const ticket = data.supportTickets.find((t) => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: 'Destek talebi bulunamadı.' });
  }

  if (ticket.userId !== req.user!.id && req.user!.role === 'user') {
    return res.status(403).json({ error: 'Bu talebe mesaj yazma yetkiniz yok.' });
  }

  const now = new Date().toISOString();
  const newMsg: SupportMessage = {
    id: 'msg_' + crypto.randomBytes(6).toString('hex'),
    senderId: req.user!.id,
    senderName: req.user!.username,
    senderRole: req.user!.role,
    message: String(message).trim(),
    createdAt: now,
  };

  ticket.messages.push(newMsg);
  ticket.updatedAt = now;
  if (req.user!.role === 'user') {
    ticket.status = 'open';
  } else {
    ticket.status = 'answered';
  }

  db.save();

  return res.json({ message: 'Mesaj gönderildi.', ticket });
});

// ==========================================
// 6. GÖREVKAZAN EKİBİ & EKİP SOHBETİ
// ==========================================

apiRouter.get('/team/info', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const teamMemberCount = data.users.filter((u) => u.isTeamMember).length;

  return res.json({
    teamMemberCount,
    isTeamMember: req.user!.isTeamMember,
    teamStatus: req.user!.teamStatus,
  });
});

apiRouter.post('/team/apply', authenticateUser, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  if (user.isTeamMember) {
    return res.status(400).json({ error: 'Zaten ekibin resmi bir üyesisiniz.' });
  }

  if (user.teamStatus === 'pending') {
    return res.status(400).json({ error: 'Zaten bekleyen bir ekip başvurunuz bulunmaktadır.' });
  }

  const data = db.getData();
  user.teamStatus = 'pending';
  user.teamAppliedAt = new Date().toISOString();

  // Create application record for admin
  const application: TeamApplication = {
    id: 'app_' + crypto.randomBytes(8).toString('hex'),
    userId: user.id,
    username: user.username,
    fullName: user.fullName,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  data.teamApplications.push(application);
  db.save();

  return res.status(201).json({
    message: 'GörevKazan Ekibi başvurunuz başarıyla alındı. Yönetici onayını bekleyiniz.',
    teamStatus: 'pending',
  });
});

apiRouter.get('/team/messages', authenticateUser, (req: AuthenticatedRequest, res) => {
  // Sadece onaylanan ekip üyeleri veya admin/yönetici ekip sohbetine erişebilir
  if (!req.user!.isTeamMember && req.user!.role !== 'yonetici' && req.user!.role !== 'admin') {
    return res.status(403).json({
      error: 'Ekip sohbetine sadece onaylanmış GörevKazan Ekibi üyeleri erişebilir.',
    });
  }

  const data = db.getData();
  // Return last 150 messages, showing only username
  const messages = data.teamMessages.slice(-150);
  return res.json({ messages });
});

apiRouter.post('/team/messages', authenticateUser, (req: AuthenticatedRequest, res) => {
  if (!req.user!.isTeamMember && req.user!.role !== 'yonetici' && req.user!.role !== 'admin') {
    return res.status(403).json({
      error: 'Ekip sohbetine sadece onaylanmış GörevKazan Ekibi üyeleri mesaj gönderebilir.',
    });
  }

  const { message, replyTo } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Mesaj boş bırakılamaz.' });
  }

  const data = db.getData();
  const newMsg: TeamMessage = {
    id: 'msg_' + crypto.randomBytes(8).toString('hex'),
    userId: req.user!.id,
    username: req.user!.username, // Sohbette kullanıcıların sadece kullanıcı adı görünür
    message: String(message).trim(),
    replyTo: replyTo && replyTo.username && replyTo.message ? {
      id: String(replyTo.id),
      username: String(replyTo.username),
      message: String(replyTo.message).slice(0, 100),
    } : undefined,
    createdAt: new Date().toISOString(),
  };

  data.teamMessages.push(newMsg);
  db.save();

  return res.status(201).json({ message: 'Mesaj gönderildi.', teamMessage: newMsg });
});

// =========================================================================
// 7. ADMIN / YÖNETİCİ SHARED ENDPOINTS (GÖREV ONAY, SOSYAL MEDYA, DESTEK)
// =========================================================================

apiRouter.get('/admin/stats', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const data = db.getData();
  return res.json({
    pendingSubmissionsCount: data.submissions.filter((s) => s.status === 'pending').length,
    pendingSocialAccountsCount: data.socialAccounts.filter((a) => a.status === 'pending').length,
    openSupportTicketsCount: data.supportTickets.filter((t) => t.status === 'open').length,
    pendingTeamAppsCount: data.teamApplications.filter((a) => a.status === 'pending').length,
    pendingWithdrawalsCount: data.withdrawals.filter((w) => w.status === 'pending').length,
    totalUsersCount: data.users.length,
    activeTasksCount: data.tasks.filter((t) => t.isActive).length,
  });
});

// Görev Kanıtları Onaylama
apiRouter.get('/admin/submissions', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const data = db.getData();
  const submissions = [...data.submissions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ submissions });
});

apiRouter.post('/admin/submissions/:id/review', authenticateUser, requireAdminOrYonetici, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { action, rejectionReason } = req.body;

  if (action !== 'approve' && action !== 'reject') {
    return res.status(400).json({ error: 'Geçersiz işlem. Onayla veya Reddet seçilmelidir.' });
  }

  const data = db.getData();
  const submission = data.submissions.find((s) => s.id === id);
  if (!submission) {
    return res.status(404).json({ error: 'Başvuru bulunamadı.' });
  }

  if (submission.status !== 'pending') {
    return res.status(400).json({ error: 'Bu başvuru zaten daha önce incelenmiştir.' });
  }

  const targetUser = data.users.find((u) => u.id === submission.userId);
  const task = data.tasks.find((t) => t.id === submission.taskId);

  if (action === 'approve') {
    submission.status = 'approved';
    submission.reviewedAt = new Date().toISOString();
    submission.reviewedBy = req.user!.username;

    // Ödül kullanıcının bakiyesine eklensin
    if (targetUser) {
      targetUser.balance += submission.reward;
    }

    if (task) {
      task.quotaUsed = (task.quotaUsed || 0) + 1;
    }

    addUserNotification({
      userId: submission.userId,
      type: 'task_submission',
      title: 'Görev Kanıtınız Onaylandı',
      message: `"${submission.taskTitle}" görevi için ilettiğiniz kanıt onaylandı. +${submission.reward.toFixed(2)} TL kazanç bakiyenize eklendi.`,
      status: 'approved',
      amount: submission.reward,
      relatedId: submission.id,
    });
  } else {
    submission.status = 'rejected';
    submission.rejectionReason = rejectionReason ? String(rejectionReason).trim() : 'Görev şartları sağlanamadı.';
    submission.reviewedAt = new Date().toISOString();
    submission.reviewedBy = req.user!.username;

    addUserNotification({
      userId: submission.userId,
      type: 'task_submission',
      title: 'Görev Kanıtınız Reddedildi',
      message: `"${submission.taskTitle}" görevi için ilettiğiniz kanıt reddedildi. Gerekçe: ${submission.rejectionReason}`,
      status: 'rejected',
      amount: submission.reward,
      relatedId: submission.id,
    });
  }

  db.save();

  return res.json({
    message: action === 'approve' ? 'Görev başvurusu onaylandı ve bakiye eklendi.' : 'Görev başvurusu reddedildi.',
    submission,
  });
});

// Sosyal Medya Hesapları Onaylama
apiRouter.get('/admin/social-accounts', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const data = db.getData();
  const accounts = [...data.socialAccounts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ accounts });
});

apiRouter.post('/admin/social-accounts/:id/review', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const { id } = req.params;
  const { action, rejectionReason } = req.body;

  if (action !== 'approve' && action !== 'reject') {
    return res.status(400).json({ error: 'Geçersiz işlem.' });
  }

  const data = db.getData();
  const account = data.socialAccounts.find((a) => a.id === id);
  if (!account) {
    return res.status(404).json({ error: 'Hesap başvurusu bulunamadı.' });
  }

  if (action === 'approve') {
    account.status = 'approved';
    account.rejectionReason = undefined;

    addUserNotification({
      userId: account.userId,
      type: 'account',
      title: 'Sosyal Medya Hesabınız Onaylandı',
      message: `${account.platform.toUpperCase()} hesabınız (@${account.accountUsername}) onaylandı. Artık platformdaki ilgili görevleri yapabilirsiniz.`,
      status: 'approved',
      relatedId: account.id,
    });
  } else {
    account.status = 'rejected';
    account.rejectionReason = rejectionReason ? String(rejectionReason).trim() : 'Hesap doğrulaması başarısız.';

    addUserNotification({
      userId: account.userId,
      type: 'account',
      title: 'Sosyal Medya Hesabınız Reddedildi',
      message: `${account.platform.toUpperCase()} hesabınız (@${account.accountUsername}) reddedildi. Gerekçe: ${account.rejectionReason}`,
      status: 'rejected',
      relatedId: account.id,
    });
  }

  account.updatedAt = new Date().toISOString();
  db.save();

  return res.json({
    message: action === 'approve' ? 'Sosyal medya hesabı onaylandı.' : 'Sosyal medya hesabı reddedildi.',
    account,
  });
});

// Destek Talepleri Yönetimi
apiRouter.get('/admin/support', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const data = db.getData();
  const tickets = [...data.supportTickets].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return res.json({ tickets });
});

apiRouter.post('/admin/support/:id/reply', authenticateUser, requireAdminOrYonetici, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Mesaj boş bırakılamaz.' });
  }

  const data = db.getData();
  const ticket = data.supportTickets.find((t) => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: 'Destek talebi bulunamadı.' });
  }

  const now = new Date().toISOString();
  const reply: SupportMessage = {
    id: 'msg_' + crypto.randomBytes(6).toString('hex'),
    senderId: req.user!.id,
    senderName: req.user!.username + ' (Yetkili)',
    senderRole: req.user!.role,
    message: String(message).trim(),
    createdAt: now,
  };

  ticket.messages.push(reply);
  ticket.status = 'answered';
  ticket.updatedAt = now;

  addUserNotification({
    userId: ticket.userId,
    type: 'support',
    title: 'Destek Talebinize Yanıt Verildi',
    message: `"${ticket.subject}" konulu destek talebinize yönetim ekibi tarafından yeni bir yanıt yazıldı.`,
    status: 'info',
    relatedId: ticket.id,
  });

  db.save();

  return res.json({ message: 'Yanıt iletildi.', ticket });
});

apiRouter.post('/admin/support/:id/status', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['open', 'answered', 'closed'].includes(status)) {
    return res.status(400).json({ error: 'Geçersiz durum.' });
  }

  const data = db.getData();
  const ticket = data.supportTickets.find((t) => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: 'Destek talebi bulunamadı.' });
  }

  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();
  db.save();

  return res.json({ message: 'Talep durumu güncellendi.', ticket });
});

// =========================================================================
// 8. YÖNETİCİ ONLY ENDPOINTS (KULLANICI BAN, BAKİYE EKLEME, EKİP BAŞVURULARI, ÇEKİMLER, GÖREV EKLEME)
// =========================================================================

// Kullanıcı Yönetimi
apiRouter.get('/admin/users', authenticateUser, requireYonetici, (req, res) => {
  const data = db.getData();
  const usersWithStats = data.users.map((u) => {
    const submissionsCount = data.submissions.filter((s) => s.userId === u.id).length;
    const approvedSubmissionsCount = data.submissions.filter((s) => s.userId === u.id && s.status === 'approved').length;
    const accountsCount = data.socialAccounts.filter((a) => a.userId === u.id).length;
    return {
      ...u,
      submissionsCount,
      approvedSubmissionsCount,
      accountsCount,
    };
  });

  return res.json({ users: usersWithStats });
});

// Kullanıcı Banlama
apiRouter.post('/admin/users/:id/ban', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const { banReason, duration } = req.body;

  if (!banReason || !banReason.trim()) {
    return res.status(400).json({ error: 'Lütfen ban sebebini belirtiniz.' });
  }

  const data = db.getData();
  const user = data.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  if (user.role === 'yonetici') {
    return res.status(400).json({ error: 'Başka bir yöneticiyi banlayamazsınız.' });
  }

  user.isBanned = true;
  user.banReason = String(banReason).trim();

  if (duration && duration !== 'permanent') {
    const now = Date.now();
    let addMs = 0;
    if (duration === '1d') addMs = 24 * 60 * 60 * 1000;
    else if (duration === '3d') addMs = 3 * 24 * 60 * 60 * 1000;
    else if (duration === '7d') addMs = 7 * 24 * 60 * 60 * 1000;
    else if (duration === '30d') addMs = 30 * 24 * 60 * 60 * 1000;
    user.banExpiresAt = new Date(now + addMs).toISOString();
  } else {
    user.banExpiresAt = null; // Süresiz
  }

  // Terminate any active sessions
  for (const [token, uid] of Object.entries(data.sessions)) {
    if (uid === user.id) {
      delete data.sessions[token];
    }
  }

  db.save();

  return res.json({ message: 'Kullanıcı başarıyla banlandı.', user });
});

// Ban Kaldırma
apiRouter.post('/admin/users/:id/unban', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const data = db.getData();
  const user = data.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  user.isBanned = false;
  user.banReason = undefined;
  user.banExpiresAt = undefined;

  db.save();

  return res.json({ message: 'Kullanıcının banı kaldırıldı.', user });
});

// Bakiye Ekleme
apiRouter.post('/admin/users/:id/add-balance', authenticateUser, requireYonetici, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { amount, description } = req.body;
  const numAmount = Number(amount);

  if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'Lütfen geçerli bir bakiye tutarı giriniz.' });
  }

  if (!description || !description.trim()) {
    return res.status(400).json({ error: 'Lütfen bakiye ekleme açıklamasını giriniz.' });
  }

  const data = db.getData();
  const targetUser = data.users.find((u) => u.id === id);
  if (!targetUser) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  const previousBalance = targetUser.balance;
  targetUser.balance += numAmount;
  const newBalance = targetUser.balance;

  const log: BalanceLog = {
    id: 'log_' + crypto.randomBytes(8).toString('hex'),
    userId: targetUser.id,
    username: targetUser.username,
    previousBalance,
    amountAdded: numAmount,
    newBalance,
    adminId: req.user!.id,
    adminUsername: req.user!.username,
    description: String(description).trim(),
    createdAt: new Date().toISOString(),
  };

  data.balanceLogs.push(log);

  addUserNotification({
    userId: targetUser.id,
    type: 'balance',
    title: 'Hesabınıza Bakiye Eklendi',
    message: `Yönetici tarafından hesabınıza +${numAmount.toFixed(2)} TL bakiye tanımlandı. Açıklama: ${String(description).trim()}`,
    status: 'approved',
    amount: numAmount,
  });

  db.save();

  return res.json({
    message: `${targetUser.username} kullanıcısına ${numAmount.toFixed(2)} TL bakiye eklendi. Yeni bakiye: ${newBalance.toFixed(2)} TL`,
    log,
    user: targetUser,
  });
});

// Rol Değiştirme (Yönetici yetkisi)
apiRouter.post('/admin/users/:id/update-role', authenticateUser, requireYonetici, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['user', 'admin', 'yonetici'].includes(role)) {
    return res.status(400).json({ error: 'Geçersiz rol. Geçerli roller: Kullanıcı, Admin, Yönetici.' });
  }

  const data = db.getData();
  const targetUser = data.users.find((u) => u.id === id);
  if (!targetUser) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  // Eğer zaten aynı roldeyse gereksiz kayıt yapmadan başarı dön
  if (targetUser.role === role) {
    return res.json({ message: 'Rol başarıyla kaydedildi.', user: targetUser });
  }

  // Son yöneticinin kendi yetkisini kaldırmasını engelle
  if (targetUser.id === req.user!.id && role !== 'yonetici') {
    const yoneticiCount = data.users.filter((u) => u.role === 'yonetici').length;
    if (yoneticiCount <= 1) {
      return res.status(400).json({ error: 'Sistemde en az bir Yönetici bulunmalıdır. Kendi yöneticilik yetkinizi kaldıramazsınız.' });
    }
  }

  targetUser.role = role as UserRole;
  db.save();

  return res.json({
    message: 'Rol başarıyla kaydedildi.',
    user: targetUser,
  });
});

// Bakiye İşlem Kayıtları
apiRouter.get('/admin/balance-logs', authenticateUser, requireYonetici, (req, res) => {
  const data = db.getData();
  const logs = [...data.balanceLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ logs });
});

// Çekim Talepleri Yönetimi
apiRouter.get('/admin/withdrawals', authenticateUser, requireYonetici, (req, res) => {
  const data = db.getData();
  const withdrawals = [...data.withdrawals].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ withdrawals });
});

apiRouter.post('/admin/withdrawals/:id/review', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const { action, rejectionReason } = req.body;

  if (action !== 'complete' && action !== 'reject') {
    return res.status(400).json({ error: 'Geçersiz işlem. Tamamla veya Reddet seçiniz.' });
  }

  const data = db.getData();
  const withdrawal = data.withdrawals.find((w) => w.id === id);
  if (!withdrawal) {
    return res.status(404).json({ error: 'Çekim talebi bulunamadı.' });
  }

  if (withdrawal.status !== 'pending') {
    return res.status(400).json({ error: 'Bu çekim talebi zaten sonuçlandırılmıştır.' });
  }

  const targetUser = data.users.find((u) => u.id === withdrawal.userId);

  if (action === 'complete') {
    withdrawal.status = 'completed';
    withdrawal.processedAt = new Date().toISOString();

    addUserNotification({
      userId: withdrawal.userId,
      type: 'withdrawal',
      title: 'Para Çekme Talebiniz Tamamlandı',
      message: `${withdrawal.amount.toFixed(2)} TL tutarındaki çekim talebiniz onaylandı ve IBAN hesabınıza aktarıldı.`,
      status: 'approved',
      amount: withdrawal.amount,
      relatedId: withdrawal.id,
    });
  } else {
    withdrawal.status = 'rejected';
    withdrawal.rejectionReason = rejectionReason ? String(rejectionReason).trim() : 'IBAN veya hesap bilgisi uyuşmazlığı.';
    withdrawal.processedAt = new Date().toISOString();

    // İade: Reddedilen tutar kullanıcı bakiyesine geri yüklenir
    if (targetUser) {
      targetUser.balance += withdrawal.amount;
    }

    addUserNotification({
      userId: withdrawal.userId,
      type: 'withdrawal',
      title: 'Para Çekme Talebiniz Reddedildi',
      message: `${withdrawal.amount.toFixed(2)} TL tutarındaki çekim talebiniz reddedildi ve bakiye hesabınıza iade edildi. Gerekçe: ${withdrawal.rejectionReason}`,
      status: 'rejected',
      amount: withdrawal.amount,
      relatedId: withdrawal.id,
    });
  }

  db.save();

  return res.json({
    message: action === 'complete' ? 'Ödeme tamamlandı olarak işaretlendi.' : 'Çekim talebi reddedildi ve tutar kullanıcıya iade edildi.',
    withdrawal,
  });
});

// Ekip Başvuruları Yönetimi
apiRouter.get('/admin/team-applications', authenticateUser, requireYonetici, (req, res) => {
  const data = db.getData();
  const apps = [...data.teamApplications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ applications: apps });
});

apiRouter.post('/admin/team-applications/:id/review', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const { action } = req.body;

  if (action !== 'approve' && action !== 'reject') {
    return res.status(400).json({ error: 'Geçersiz işlem.' });
  }

  const data = db.getData();
  const app = data.teamApplications.find((a) => a.id === id);
  if (!app) {
    return res.status(404).json({ error: 'Başvuru bulunamadı.' });
  }

  const targetUser = data.users.find((u) => u.id === app.userId);

  if (action === 'approve') {
    app.status = 'approved';
    if (targetUser) {
      targetUser.isTeamMember = true;
      targetUser.teamStatus = 'approved';
    }

    addUserNotification({
      userId: app.userId,
      type: 'team',
      title: 'Ekip Başvurunuz Onaylandı',
      message: 'Tebrikler! GörevKazan Ekibi üyeliğiniz onaylandı. Artık Ekip Sohbetine katılabilir ve ayrıcalıklardan yararlanabilirsiniz.',
      status: 'approved',
      relatedId: app.id,
    });
  } else {
    app.status = 'rejected';
    if (targetUser) {
      targetUser.isTeamMember = false;
      targetUser.teamStatus = 'rejected';
    }

    addUserNotification({
      userId: app.userId,
      type: 'team',
      title: 'Ekip Başvurunuz Reddedildi',
      message: 'GörevKazan Ekibi başvurunuz şu an için onaylanamadı.',
      status: 'rejected',
      relatedId: app.id,
    });
  }

  db.save();

  return res.json({
    message: action === 'approve' ? 'Kullanıcı GörevKazan Ekibine kabul edildi.' : 'Başvuru reddedildi.',
    application: app,
  });
});

apiRouter.post('/admin/team-members/:userId/remove', authenticateUser, requireYonetici, (req, res) => {
  const { userId } = req.params;
  const data = db.getData();
  const targetUser = data.users.find((u) => u.id === userId);
  if (!targetUser) {
    return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  }

  targetUser.isTeamMember = false;
  targetUser.teamStatus = 'none';

  db.save();
  return res.json({ message: 'Kullanıcı ekipten çıkarıldı.' });
});

// Görev Ekleme ve Yönetimi
apiRouter.get('/admin/tasks', authenticateUser, requireYonetici, (req, res) => {
  const data = db.getData();
  return res.json({ tasks: data.tasks });
});

apiRouter.post('/admin/tasks/create', authenticateUser, requireYonetici, (req, res) => {
  const { title, description, platform, taskUrl, reward, quotaLimit } = req.body;

  if (!title || !description || !platform || !taskUrl || !reward || !quotaLimit) {
    return res.status(400).json({ error: 'Lütfen tüm görev alanlarını doldurunuz.' });
  }

  const validPlatforms: SocialPlatform[] = ['instagram', 'tiktok', 'youtube', 'facebook', 'google', 'twitter'];
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ error: 'Geçersiz platform.' });
  }

  const data = db.getData();
  const newTask: Task = {
    id: 'task_' + crypto.randomBytes(8).toString('hex'),
    title: String(title).trim(),
    description: String(description).trim(),
    platform: platform as SocialPlatform,
    taskUrl: String(taskUrl).trim(),
    reward: Number(reward),
    quotaLimit: Number(quotaLimit),
    quotaUsed: 0,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  data.tasks.push(newTask);
  db.save();

  return res.status(201).json({ message: 'Yeni görev oluşturuldu.', task: newTask });
});

apiRouter.post('/admin/tasks/:id/toggle', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const data = db.getData();
  const task = data.tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: 'Görev bulunamadı.' });
  }

  task.isActive = !task.isActive;
  db.save();

  return res.json({ message: task.isActive ? 'Görev aktifleştirildi.' : 'Görev durduruldu.', task });
});

apiRouter.put('/admin/tasks/:id', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const { title, description, platform, taskUrl, reward, quotaLimit } = req.body;
  const data = db.getData();
  const task = data.tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: 'Görev bulunamadı.' });
  }

  if (title) task.title = String(title).trim();
  if (description) task.description = String(description).trim();
  if (platform) task.platform = platform;
  if (taskUrl) task.taskUrl = String(taskUrl).trim();
  if (reward !== undefined) task.reward = Number(reward);
  if (quotaLimit !== undefined) task.quotaLimit = Number(quotaLimit);

  db.save();
  return res.json({ message: 'Görev güncellendi.', task });
});

apiRouter.delete('/admin/tasks/:id', authenticateUser, requireYonetici, (req, res) => {
  const { id } = req.params;
  const data = db.getData();
  const index = data.tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Görev bulunamadı.' });
  }

  data.tasks.splice(index, 1);
  db.save();

  return res.json({ message: 'Görev silindi.' });
});

// ==========================================
// 8. BAKİYE YÜKLEME & GÖREV VER BAKİYESİ
// ==========================================

// Kullanıcının Bakiye Yükleme Talebi Oluşturması
apiRouter.post('/deposits/create', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { amount } = req.body;
  const numAmount = Number(amount);

  if (!numAmount || isNaN(numAmount) || numAmount < 50) {
    return res.status(400).json({ error: 'Minimum ödeme ve bakiye yükleme tutarı 50 TL\'dir.' });
  }

  const data = db.getData();
  const user = req.user!;

  const newDeposit: DepositRequest = {
    id: 'dep_' + crypto.randomBytes(8).toString('hex'),
    userId: user.id,
    username: user.username,
    fullName: user.fullName,
    amount: numAmount,
    paymentMethod: 'Banka Havalesi',
    receiverName: 'Sefa Emir Kocaoğlu',
    iban: 'TR340006701000000240631557',
    bankName: 'Yapı Kredi',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  if (!data.depositRequests) {
    data.depositRequests = [];
  }
  data.depositRequests.push(newDeposit);
  db.save();

  return res.status(201).json({
    message: 'Ödeme talebiniz oluşturuldu. Durum: Ödeme Onayı Bekliyor.',
    deposit: newDeposit,
  });
});

// Kullanıcının Kendi Bakiye Yükleme Talepleri
apiRouter.get('/deposits/my', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const list = (data.depositRequests || [])
    .filter((d) => d.userId === req.user!.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json({
    deposits: list,
    advertiserBalance: req.user!.advertiserBalance || 0,
  });
});

// Admin / Yönetici: Tüm Bakiye Yükleme Taleplerini Listele
apiRouter.get('/admin/deposits', authenticateUser, requireAdminOrYonetici, (req, res) => {
  const data = db.getData();
  const list = [...(data.depositRequests || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ deposits: list });
});

// Admin / Yönetici: Bakiye Yükleme Talebini Onayla veya Reddet
apiRouter.post('/admin/deposits/:id/review', authenticateUser, requireAdminOrYonetici, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { action, rejectionReason } = req.body;

  if (action !== 'approve' && action !== 'reject') {
    return res.status(400).json({ error: 'Geçersiz işlem. Onayla veya Reddet seçiniz.' });
  }

  const data = db.getData();
  const deposit = (data.depositRequests || []).find((d) => d.id === id);
  if (!deposit) {
    return res.status(404).json({ error: 'Bakiye yükleme talebi bulunamadı.' });
  }

  // 4. Aynı ödeme talebi ikinci kez onaylanamasın ve kullanıcıya ikinci kez bakiye eklenmesin
  if (deposit.status !== 'pending') {
    return res.status(400).json({ error: 'Bu ödeme talebi daha önce sonuçlandırılmıştır (Durum: ' + deposit.status + ').' });
  }

  const targetUser = data.users.find((u) => u.id === deposit.userId);
  if (!targetUser) {
    return res.status(404).json({ error: 'Talebin ait olduğu kullanıcı bulunamadı.' });
  }

  const adminUser = req.user!;

  if (action === 'approve') {
    const prevBalance = targetUser.advertiserBalance || 0;
    const addAmount = Number(deposit.amount) || 0;

    // 1 & 2 & 3: Durumu güncelle ve tutarı kullanıcının mevcut Görev Ver Bakiyesine ekle
    targetUser.advertiserBalance = prevBalance + addAmount;
    deposit.status = 'approved';
    deposit.processedAt = new Date().toISOString();
    deposit.approvedBy = adminUser.id;
    deposit.approvedByUsername = adminUser.username;

    // 8. İşlem geçmişine kaydet
    const log: BalanceLog = {
      id: 'log_' + crypto.randomBytes(8).toString('hex'),
      userId: targetUser.id,
      username: targetUser.username,
      previousBalance: prevBalance,
      amountAdded: addAmount,
      newBalance: targetUser.advertiserBalance,
      adminId: adminUser.id,
      adminUsername: adminUser.username,
      description: `Banka Havalesi ile Görev Ver Bakiyesi (${addAmount} TL Onaylandı - Talep ID: ${deposit.id})`,
      createdAt: new Date().toISOString(),
    };

    if (!data.balanceLogs) {
      data.balanceLogs = [];
    }
    data.balanceLogs.push(log);

    addUserNotification({
      userId: targetUser.id,
      type: 'deposit',
      title: 'Bakiye Yükleme Talebiniz Onaylandı',
      message: `${addAmount.toFixed(2)} TL tutarındaki ödeme bildiriminiz onaylandı ve Görev Ver bakiyenize aktarıldı.`,
      status: 'approved',
      amount: addAmount,
      relatedId: deposit.id,
    });
  } else {
    deposit.status = 'rejected';
    deposit.rejectionReason = rejectionReason ? String(rejectionReason).trim() : 'Ödeme banka hesabına ulaşmadı veya dekont uyuşmadı.';
    deposit.processedAt = new Date().toISOString();
    deposit.approvedBy = adminUser.id;
    deposit.approvedByUsername = adminUser.username;

    addUserNotification({
      userId: targetUser.id,
      type: 'deposit',
      title: 'Bakiye Yükleme Talebiniz Reddedildi',
      message: `${Number(deposit.amount || 0).toFixed(2)} TL tutarındaki bakiye yükleme talebiniz reddedildi. Gerekçe: ${deposit.rejectionReason}`,
      status: 'rejected',
      amount: Number(deposit.amount || 0),
      relatedId: deposit.id,
    });
  }

  // 9 & 10: Backend / database tarafında kalıcı güncelleme
  db.save();

  return res.json({
    message: action === 'approve' ? 'Ödeme başarıyla onaylandı ve bakiye eklendi.' : 'Ödeme talebi reddedildi.',
    deposit,
    user: targetUser,
  });
});

// Kullanıcı Görev Ver Bakiyesi ile Görev Siparişi Yayınlama
apiRouter.post('/advertiser/tasks/create', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { title, description, platform, taskUrl, reward, quotaLimit } = req.body;

  if (!title || !description || !platform || !taskUrl || !reward || !quotaLimit) {
    return res.status(400).json({ error: 'Lütfen tüm görev alanlarını doldurunuz.' });
  }

  const validPlatforms: SocialPlatform[] = ['instagram', 'tiktok', 'youtube', 'facebook', 'google', 'twitter'];
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ error: 'Geçersiz platform.' });
  }

  const numReward = Number(reward);
  const numQuota = Number(quotaLimit);

  if (numReward < 1 || numQuota < 1) {
    return res.status(400).json({ error: 'Geçersiz ödül veya kota miktarı.' });
  }

  const totalCost = numReward * numQuota;
  const user = req.user!;
  const currentAdvBalance = user.advertiserBalance || 0;

  if (currentAdvBalance < totalCost) {
    return res.status(400).json({
      error: `Yetersiz Görev Ver bakiyesi! Toplam maliyet: ${totalCost.toFixed(2)} TL, Mevcut Görev Ver bakiyeniz: ${currentAdvBalance.toFixed(2)} TL. Lütfen önce bakiye yükleyiniz.`,
    });
  }

  // Deduct from user's dedicated advertiserBalance
  user.advertiserBalance -= totalCost;

  const data = db.getData();
  const newTask: Task = {
    id: 'task_' + crypto.randomBytes(8).toString('hex'),
    title: String(title).trim(),
    description: String(description).trim(),
    platform: platform as SocialPlatform,
    taskUrl: String(taskUrl).trim(),
    reward: numReward,
    quotaLimit: numQuota,
    quotaUsed: 0,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  data.tasks.push(newTask);
  db.save();

  return res.status(201).json({
    message: 'Göreviniz başarıyla yayınlandı ve topluluğa sunuldu!',
    task: newTask,
    remainingAdvertiserBalance: user.advertiserBalance,
  });
});

// ==========================================
// 12. USER NOTIFICATIONS (BİLDİRİMLER)
// ==========================================

apiRouter.get('/notifications', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const userId = req.user!.id;

  if (!data.notifications) {
    data.notifications = [];
  }

  let userNotifs = data.notifications.filter((n) => n.userId === userId);

  // If user has no notifications yet, synthesize past transactions/submissions so they have rich initial history
  if (userNotifs.length === 0) {
    // Check deposits
    for (const d of (data.depositRequests || []).filter((dp) => dp.userId === userId)) {
      if (d.status === 'approved') {
        data.notifications.push({
          id: 'notif_init_dep_' + d.id,
          userId,
          type: 'deposit',
          title: 'Bakiye Yükleme Talebiniz Onaylandı',
          message: `${d.amount.toFixed(2)} TL tutarındaki bakiye yükleme talebiniz onaylandı ve Görev Ver bakiyenize aktarıldı.`,
          status: 'approved',
          amount: d.amount,
          relatedId: d.id,
          isRead: true,
          createdAt: d.processedAt || d.createdAt,
        });
      } else if (d.status === 'rejected') {
        data.notifications.push({
          id: 'notif_init_dep_' + d.id,
          userId,
          type: 'deposit',
          title: 'Bakiye Yükleme Talebiniz Reddedildi',
          message: `${d.amount.toFixed(2)} TL tutarındaki bakiye yükleme talebiniz reddedildi. Gerekçe: ${d.rejectionReason || 'Ödeme doğrulanamadı'}`,
          status: 'rejected',
          amount: d.amount,
          relatedId: d.id,
          isRead: true,
          createdAt: d.processedAt || d.createdAt,
        });
      }
    }

    // Check submissions
    for (const s of (data.submissions || []).filter((sub) => sub.userId === userId)) {
      if (s.status === 'approved') {
        data.notifications.push({
          id: 'notif_init_sub_' + s.id,
          userId,
          type: 'task_submission',
          title: 'Görev Kanıtınız Onaylandı',
          message: `"${s.taskTitle}" görevi için ilettiğiniz kanıt onaylandı. +${s.reward.toFixed(2)} TL bakiyenize eklendi.`,
          status: 'approved',
          amount: s.reward,
          relatedId: s.id,
          isRead: true,
          createdAt: s.reviewedAt || s.createdAt,
        });
      } else if (s.status === 'rejected') {
        data.notifications.push({
          id: 'notif_init_sub_' + s.id,
          userId,
          type: 'task_submission',
          title: 'Görev Kanıtınız Reddedildi',
          message: `"${s.taskTitle}" görevi için ilettiğiniz kanıt reddedildi. Gerekçe: ${s.rejectionReason || 'Şartlar sağlanamadı'}`,
          status: 'rejected',
          amount: s.reward,
          relatedId: s.id,
          isRead: true,
          createdAt: s.reviewedAt || s.createdAt,
        });
      }
    }

    // Check withdrawals
    for (const w of (data.withdrawals || []).filter((wd) => wd.userId === userId)) {
      if (w.status === 'completed' || w.status === 'approved') {
        data.notifications.push({
          id: 'notif_init_wd_' + w.id,
          userId,
          type: 'withdrawal',
          title: 'Para Çekme Talebiniz Onaylandı',
          message: `${w.amount.toFixed(2)} TL tutarındaki çekim talebiniz onaylandı ve banka hesabınıza transfer edildi.`,
          status: 'approved',
          amount: w.amount,
          relatedId: w.id,
          isRead: true,
          createdAt: w.processedAt || w.createdAt,
        });
      } else if (w.status === 'rejected') {
        data.notifications.push({
          id: 'notif_init_wd_' + w.id,
          userId,
          type: 'withdrawal',
          title: 'Para Çekme Talebiniz Reddedildi',
          message: `${w.amount.toFixed(2)} TL tutarındaki çekim talebiniz reddedildi. Gerekçe: ${w.rejectionReason || 'Hesap uyuşmazlığı'}`,
          status: 'rejected',
          amount: w.amount,
          relatedId: w.id,
          isRead: true,
          createdAt: w.processedAt || w.createdAt,
        });
      }
    }

    // Check accounts
    for (const a of (data.socialAccounts || []).filter((acc) => acc.userId === userId)) {
      if (a.status === 'approved') {
        data.notifications.push({
          id: 'notif_init_acc_' + a.id,
          userId,
          type: 'account',
          title: 'Sosyal Medya Hesabınız Onaylandı',
          message: `${a.platform.toUpperCase()} hesabınız (@${a.accountUsername}) onaylandı.`,
          status: 'approved',
          relatedId: a.id,
          isRead: true,
          createdAt: a.updatedAt || a.createdAt,
        });
      }
    }

    // Check welcome notification if still empty
    if (data.notifications.filter((n) => n.userId === userId).length === 0) {
      data.notifications.push({
        id: 'notif_welcome_' + userId,
        userId,
        type: 'system',
        title: 'görevKazan Platformuna Hoş Geldiniz!',
        message: 'Görevleri tamamlayarak kazanç elde edebilir, kendi görevlerinizi vererek sosyal medya hesaplarınızı büyütebilirsiniz.',
        status: 'info',
        isRead: false,
        createdAt: req.user!.createdAt || new Date().toISOString(),
      });
    }

    db.save();
    userNotifs = data.notifications.filter((n) => n.userId === userId);
  }

  // Sort by createdAt descending
  const sorted = [...userNotifs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const unreadCount = sorted.filter((n) => !n.isRead).length;

  return res.json({
    notifications: sorted,
    unreadCount,
  });
});

apiRouter.post('/notifications/mark-read', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { id } = req.body;
  const data = db.getData();
  const userId = req.user!.id;

  if (!data.notifications) data.notifications = [];

  if (id) {
    const notif = data.notifications.find((n) => n.id === id && n.userId === userId);
    if (notif) {
      notif.isRead = true;
      db.save();
    }
  }

  const unreadCount = data.notifications.filter((n) => n.userId === userId && !n.isRead).length;
  return res.json({ success: true, unreadCount });
});

apiRouter.post('/notifications/mark-all-read', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const userId = req.user!.id;

  if (!data.notifications) data.notifications = [];

  for (const n of data.notifications) {
    if (n.userId === userId) {
      n.isRead = true;
    }
  }

  db.save();
  return res.json({ success: true, unreadCount: 0 });
});

apiRouter.delete('/notifications/:id', authenticateUser, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const data = db.getData();
  const userId = req.user!.id;

  if (!data.notifications) data.notifications = [];

  const initialLen = data.notifications.length;
  data.notifications = data.notifications.filter((n) => !(n.id === id && n.userId === userId));

  if (data.notifications.length !== initialLen) {
    db.save();
  }

  const unreadCount = data.notifications.filter((n) => n.userId === userId && !n.isRead).length;
  return res.json({ success: true, unreadCount });
});

apiRouter.delete('/notifications/clear-all', authenticateUser, (req: AuthenticatedRequest, res) => {
  const data = db.getData();
  const userId = req.user!.id;

  if (!data.notifications) data.notifications = [];

  data.notifications = data.notifications.filter((n) => n.userId !== userId);
  db.save();

  return res.json({ success: true, unreadCount: 0 });
});
