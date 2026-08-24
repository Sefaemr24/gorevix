import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  Plus,
  Send,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { formatDate } from '../lib/utils';
import { api } from '../lib/api';
import type { User, SupportTicket } from '../types';

interface SupportViewProps {
  user: User;
}

export const SupportView: React.FC<SupportViewProps> = ({ user }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);

  // New ticket state
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Bakiye ve Ödeme İşlemleri');
  const [message, setMessage] = useState('');
  const [creating, setCreating] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const categories = [
    'Bakiye ve Ödeme İşlemleri',
    'Görev ve Kanıt Onayı',
    'Sosyal Medya Hesabı Doğrulama',
    'GörevKazan Ekibi Başvurusu',
    'Teknik Destek ve Hesap',
    'Diğer Sorular',
  ];

  const fetchTickets = async () => {
    try {
      const res = await api.getMyTickets();
      setTickets(res.tickets);
      if (activeTicket) {
        const updated = res.tickets.find((t) => t.id === activeTicket.id);
        if (updated) setActiveTicket(updated);
      }
    } catch (err) {
      console.error('Failed to fetch support tickets:', err);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setCreating(true);
    try {
      const res = await api.createTicket({ subject, category, message });
      setNewModalOpen(false);
      setSubject('');
      setMessage('');
      fetchTickets();
      setActiveTicket(res.ticket);
    } catch (err: any) {
      alert(err.message || 'Destek talebi oluşturulamadı.');
    } finally {
      setCreating(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyMessage.trim()) return;

    setSendingReply(true);
    try {
      const res = await api.sendTicketMessage(activeTicket.id, replyMessage);
      setReplyMessage('');
      setActiveTicket(res.ticket);
      fetchTickets();
    } catch (err: any) {
      alert(err.message || 'Mesaj iletilemedi.');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-emerald-400" />
            <span>Destek Merkezi</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Sorularınız, ödeme veya görev onay talepleriniz için 7/24 destek ekibimize ulaşabilirsiniz.
          </p>
        </div>

        <button
          onClick={() => setNewModalOpen(true)}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Destek Talebi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Tickets List */}
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-3">
          <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
            Talepleriniz ({tickets.length})
          </h3>

          {tickets.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Henüz bir destek talebiniz bulunmuyor.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
              {tickets.map((t) => {
                const isSelected = activeTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTicket(t)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition flex flex-col justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        {t.category}
                      </span>
                      {t.status === 'open' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-bold">
                          Açık
                        </span>
                      )}
                      {t.status === 'answered' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-bold">
                          Yanıtlandı
                        </span>
                      )}
                      {t.status === 'closed' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">
                          Kapatıldı
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-xs line-clamp-1">{t.subject}</div>
                    <div className="text-[10px] text-slate-500">{formatDate(t.updatedAt)}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Col: Active Ticket Details & Conversation */}
        <div className="lg:col-span-2 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[560px]">
          {activeTicket ? (
            <>
              {/* Ticket Header */}
              <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">
                    {activeTicket.category}
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-white mt-0.5">
                    {activeTicket.subject}
                  </h2>
                </div>
                <div>
                  {activeTicket.status === 'open' && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      Yanıt Bekleniyor
                    </span>
                  )}
                  {activeTicket.status === 'answered' && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                      Yetkili Yanıtladı
                    </span>
                  )}
                  {activeTicket.status === 'closed' && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400">
                      Talep Kapatıldı
                    </span>
                  )}
                </div>
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-950/30">
                {activeTicket.messages.map((m) => {
                  const isUserSender = m.senderId === user.id;

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isUserSender ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`p-4 rounded-2xl max-w-[85%] text-xs sm:text-sm ${
                          isUserSender
                            ? 'bg-slate-800 text-white rounded-tr-none'
                            : 'bg-emerald-950/40 text-emerald-100 border border-emerald-800/40 rounded-tl-none'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-[10px] mb-1.5 opacity-75">
                          <span className="font-bold flex items-center gap-1">
                            {!isUserSender && <Shield className="w-3 h-3 text-emerald-400" />}
                            {m.senderName}
                          </span>
                          <span>{formatDate(m.createdAt)}</span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap">{m.message}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Box */}
              {activeTicket.status !== 'closed' ? (
                <form onSubmit={handleSendReply} className="p-3 border-t border-slate-800 bg-slate-900/90 flex gap-2">
                  <input
                    type="text"
                    required
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Yanıtınızı yazın..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyMessage.trim()}
                    className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-md shadow-emerald-500/20 disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Gönder</span>
                  </button>
                </form>
              ) : (
                <div className="p-3 text-center text-xs text-slate-500 border-t border-slate-800 bg-slate-950/50">
                  Bu destek talebi kapatılmıştır.
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
              <MessageSquare className="w-12 h-12 text-slate-700 mb-3" />
              <h4 className="font-bold text-white text-sm">Talep Seçin veya Yeni Oluşturun</h4>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Sol listeden geçmiş taleplerinizi inceleyebilir veya yeni destek talebi açabilirsiniz.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* NEW TICKET MODAL */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl">
            <button
              onClick={() => setNewModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Yeni Destek Talebi</h2>
                <p className="text-xs text-slate-400">Sorununuzu veya talebinizi detaylı iletiniz</p>
              </div>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">Kategori *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">Konu Başlığı *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Örn: Bakiye çekim talebim hakkında"
                  className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">Mesajınız *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Lütfen sorununuzu veya talebinizi detaylı açıklayınız..."
                  className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold rounded-xl text-xs transition"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={creating || !subject.trim() || !message.trim()}
                  className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {creating ? 'Gönderiliyor...' : 'Talebi İlet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
