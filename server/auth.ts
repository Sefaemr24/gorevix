import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { db } from './db';
import type { User } from '../src/types';

export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string;
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function authenticateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Oturum bulunamadı. Lütfen giriş yapınız.' });
  }

  const token = authHeader.substring(7).trim();
  const data = db.getData();
  const userId = data.sessions[token];

  if (!userId) {
    return res.status(401).json({ error: 'Oturum süresi dolmuş veya geçersiz. Lütfen tekrar giriş yapınız.' });
  }

  const user = data.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(401).json({ error: 'Kullanıcı bulunamadı.' });
  }

  // Check ban status
  if (user.isBanned) {
    if (user.banExpiresAt && new Date(user.banExpiresAt).getTime() <= Date.now()) {
      // Ban expired automatically
      user.isBanned = false;
      user.banReason = undefined;
      user.banExpiresAt = undefined;
      db.save();
    } else {
      return res.status(403).json({
        error: 'Hesabınız Banlandı',
        isBanned: true,
        banReason: user.banReason || 'Yönetici tarafından kurallara uyulmadığı gerekçesiyle askıya alındı.',
        banExpiresAt: user.banExpiresAt,
      });
    }
  }

  req.user = user;
  req.token = token;
  next();
}

export function requireAdminOrYonetici(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'yonetici')) {
    return res.status(403).json({ error: 'Yetkisiz erişim. Sadece yetkili personel erişebilir.' });
  }
  next();
}

export function requireYonetici(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'yonetici') {
    return res.status(403).json({ error: 'Yetkisiz erişim. Bu işlem sadece Yönetici (Tam Yetki) tarafından yapılabilir.' });
  }
  next();
}
