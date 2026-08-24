import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Send,
  Smile,
  Reply,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  X,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';
import { formatDate } from '../lib/utils';
import { api } from '../lib/api';
import type { User, TeamMessage } from '../types';

interface TeamViewProps {
  user: User;
  onUserUpdated: () => void;
}

export const TeamView: React.FC<TeamViewProps> = ({ user, onUserUpdated }) => {
  const [teamCount, setTeamCount] = useState<number>(0);
  const [isMember, setIsMember] = useState<boolean>(user.isTeamMember);
  const [teamStatus, setTeamStatus] = useState<string>(user.teamStatus);
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  // Chat state
  const [messages, setMessages] = useState<TeamMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [replyingTo, setReplyingTo] = useState<TeamMessage | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [sendingMsg, setSendingMsg] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickEmojis = ['🔥', '🚀', '👍', '💰', '👏', '🎉', '❤️', '🎯', '💯', '🤝', '🙌', '✨'];

  const fetchTeamInfo = async () => {
    try {
      const res = await api.getTeamInfo();
      setTeamCount(res.teamMemberCount);
      setIsMember(res.isTeamMember);
      setTeamStatus(res.teamStatus);
    } catch (err) {
      console.error('Failed to fetch team info:', err);
    }
  };

  const fetchMessages = async () => {
    if (!isMember && user.role !== 'yonetici' && user.role !== 'admin') return;
    try {
      const res = await api.getTeamMessages();
      setMessages(res.messages);
    } catch (err) {
      console.error('Failed to fetch team messages:', err);
    }
  };

  useEffect(() => {
    fetchTeamInfo();
  }, []);

  useEffect(() => {
    if (isMember || user.role === 'yonetici' || user.role === 'admin') {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3500);
      return () => clearInterval(interval);
    }
  }, [isMember, user.role]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleApply = async () => {
    setApplying(true);
    setApplyError(null);
    setApplySuccess(null);

    try {
      const res = await api.applyForTeam();
      setApplySuccess(res.message);
      setTeamStatus('pending');
      onUserUpdated();
    } catch (err: any) {
      setApplyError(err.message || 'Başvuru yapılamadı.');
    } finally {
      setApplying(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSendingMsg(true);
    try {
      const replyData = replyingTo
        ? {
            id: replyingTo.id,
            username: replyingTo.username,
            message: replyingTo.message,
          }
        : undefined;

      const res = await api.sendTeamMessage({
        message: newMessage,
        replyTo: replyData,
      });

      setMessages((prev) => [...prev, res.teamMessage]);
      setNewMessage('');
      setReplyingTo(null);
      setShowEmojiPicker(false);
    } catch (err: any) {
      alert(err.message || 'Mesaj gönderilemedi.');
    } finally {
      setSendingMsg(false);
    }
  };

  const addEmoji = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl mx-auto">
      {/* Exact Header specifications */}
      <div className="text-center py-6 px-4 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />

        {/* Logo-style Title */}
        <div className="inline-flex items-center gap-2 mb-2">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-lg shadow-emerald-500/20">
            <Users className="w-6 h-6" />
          </div>
          <span className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            <span>GörevKazan</span>{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Ekibi
            </span>
          </span>
        </div>

        {/* Member count subtext */}
        <div className="text-xs sm:text-sm font-bold text-emerald-400 mb-3">
          Ekipte {teamCount} kişi var
        </div>

        {/* Exact required description text */}
        <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-lg mx-auto leading-relaxed">
          "GörevKazan ekibi herkesin toplandığı, sohbet ettiği ve birbirlerine destek çıktığı yerdir."
        </p>
      </div>

      {/* Non-member application section */}
      {!isMember && user.role !== 'yonetici' && user.role !== 'admin' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-5 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/30">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-white">Ekip Üyeliği ve Sohbet Odası</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              GörevKazan Ekibi'ne katılarak sadece üyelere özel sohbet odasına erişebilir, görev ipuçlarını anlık alabilir ve topluluk ile yardımlaşabilirsiniz.
            </p>
          </div>

          {applyError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center justify-center gap-2 max-w-md mx-auto">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{applyError}</span>
            </div>
          )}

          {applySuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-center gap-2 max-w-md mx-auto">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{applySuccess}</span>
            </div>
          )}

          {teamStatus === 'pending' ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <Clock className="w-4 h-4 text-amber-400 animate-spin" />
              <span>Ekip Başvurunuz İnceleniyor (Yönetici Onayı Bekleniyor)</span>
            </div>
          ) : teamStatus === 'rejected' ? (
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold">
                <span>Başvurunuz kabul edilmedi. Daha sonra tekrar başvurabilirsiniz.</span>
              </div>
              <div>
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="py-3 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 transition cursor-pointer"
                >
                  {applying ? 'Başvuru Gönderiliyor...' : 'Yeniden Ekibe Başvur'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <button
                onClick={handleApply}
                disabled={applying}
                className="py-3 px-8 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-sm shadow-xl shadow-emerald-500/25 transition flex items-center justify-center gap-2 mx-auto cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>{applying ? 'Başvuru Gönderiliyor...' : 'Ekibe Başvur'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TEAM CHAT: ONLY APPROVED MEMBERS CAN ACCESS */}
      {(isMember || user.role === 'yonetici' || user.role === 'admin') && (
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl overflow-hidden flex flex-col h-[580px]">
          {/* Chat Header */}
          <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  <span>Canlı Ekip Sohbeti</span>
                </h3>
                <span className="text-[10px] text-slate-400">
                  Yalnızca onaylı görevKazan ekip üyelerine açıktır
                </span>
              </div>
            </div>

            <div className="text-[11px] font-semibold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              @{user.username}
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-slate-950/40">
            {messages.length === 0 ? (
              <div className="text-center py-16 text-slate-500 text-xs">
                Henüz mesaj bulunmuyor. İlk mesajı siz gönderin!
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.username.toLowerCase() === user.username.toLowerCase();

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
                  >
                    {/* Quoted reply banner if present */}
                    {msg.replyTo && (
                      <div
                        className={`text-[11px] px-3 py-1 rounded-t-xl max-w-sm mb-0.5 border-t border-x ${
                          isMe
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-800/40'
                            : 'bg-slate-800/60 text-slate-300 border-slate-700/60'
                        }`}
                      >
                        <span className="font-bold mr-1">@{msg.replyTo.username}:</span>
                        <span className="italic truncate">{msg.replyTo.message}</span>
                      </div>
                    )}

                    <div
                      className={`relative px-4 py-2.5 rounded-2xl max-w-[85%] sm:max-w-md shadow-md text-xs sm:text-sm ${
                        isMe
                          ? 'bg-emerald-600 text-white rounded-tr-none'
                          : 'bg-slate-800/90 text-slate-100 border border-slate-700/70 rounded-tl-none'
                      }`}
                    >
                      {/* Strictly show ONLY username */}
                      <div className="flex items-center justify-between gap-3 text-[10px] mb-1">
                        <span className={`font-bold ${isMe ? 'text-emerald-200' : 'text-emerald-400'}`}>
                          @{msg.username}
                        </span>
                        <span className={isMe ? 'text-emerald-200' : 'text-slate-400'}>
                          {formatDate(msg.createdAt)}
                        </span>
                      </div>

                      {/* Message Content */}
                      <p className="leading-relaxed break-words whitespace-pre-wrap">
                        {msg.message}
                      </p>

                      {/* Reply button on hover */}
                      <button
                        type="button"
                        onClick={() => setReplyingTo(msg)}
                        className={`absolute -bottom-2 ${
                          isMe ? '-left-6' : '-right-6'
                        } opacity-0 group-hover:opacity-100 p-1 bg-slate-900 border border-slate-700 rounded-full text-slate-400 hover:text-emerald-400 transition shadow`}
                        title="Yanıtla"
                        aria-label="Yanıtla"
                      >
                        <Reply className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Emoji Bar & Reply Context */}
          <div className="p-3 border-t border-slate-800 bg-slate-900/90 space-y-2">
            {/* Replying banner */}
            {replyingTo && (
              <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-slate-300 border border-slate-700">
                <div className="flex items-center gap-1.5 truncate">
                  <Reply className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    <strong>@{replyingTo.username}</strong> kullanıcısına yanıt veriyorsunuz
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="p-0.5 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Quick Emoji Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {quickEmojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => addEmoji(emoji)}
                  className="px-2 py-1 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-sm transition cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Chat input form */}
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ekip sohbetine bir mesaj yazın..."
                  className="w-full pl-3.5 pr-10 py-2.5 bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500 transition"
                />
              </div>

              <button
                type="submit"
                disabled={sendingMsg || !newMessage.trim()}
                className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-md shadow-emerald-500/20 disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Gönder</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
