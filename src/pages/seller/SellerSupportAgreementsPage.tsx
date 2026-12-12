import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle2, FileText, HelpCircle, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { mockAgreementService } from '../../services/mockServices';
import { formatDateTime } from '../../utils/format';

export const SellerAgreementsPage: React.FC = () => {
  const { agreements, acceptances, currentUser } = useApp();
  const userId = currentUser?.id || 'seller-store-1';
  const sellerAgreements = agreements.filter(
    (a) =>
      a.applicableRoles.includes('seller') ||
      a.type === 'Privacy Policy' ||
      a.type === 'Platform Usage Agreement'
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
        <h2 className="font-display font-bold text-lg text-[#172B4D]">
          Seller Agreements & Policy Compliance (Demo)
        </h2>
        <p className="text-xs text-[#66756D]">
          Review sample Seller Agreement, Commission Terms, Return/Refund Policies, and record demo consent.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sellerAgreements.map((agr) => {
          const accepted = mockAgreementService.isAccepted(acceptances, agr, userId);
          return (
            <div
              key={agr.id}
              className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FileText className="w-5 h-5 text-[#168A55]" />
                  {accepted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#15803D]">
                      <CheckCircle2 className="w-3 h-3" /> Accepted
                    </span>
                  ) : (
                    <StatusBadge status={agr.status} />
                  )}
                </div>
                <h3 className="font-display font-bold text-base text-[#172B4D]">{agr.type}</h3>
                <p className="text-xs text-[#66756D] line-clamp-2">{agr.summary}</p>
                <div className="text-[11px] text-[#66756D]">
                  {agr.version} • Effective {agr.effectiveDate}
                </div>
              </div>
              <Link
                to={`/agreements/${agr.id}`}
                className="block w-full text-center py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold"
              >
                Open Agreement
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SellerSupportPage: React.FC = () => {
  const { notifications, markNotificationRead, tickets, createTicket, replyTicket } = useApp();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const activeTicket = tickets[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    createTicket({ category: 'Order', subject, message });
    setSubject('');
    setMessage('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Seller Notifications */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs">
        <h2 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#FF9F1C]" /> Seller Notifications & Alerts
        </h2>
        <div className="space-y-2.5">
          {notifications.slice(0, 6).map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-3.5 rounded-xl border text-xs cursor-pointer ${
                n.isRead ? 'bg-[#F7F9F7] border-[#E4EBE6]' : 'bg-emerald-50 border-[#168A55]/40'
              }`}
            >
              <div className="font-bold text-[#172B4D]">{n.title}</div>
              <div className="text-[#66756D] mt-0.5">{n.message}</div>
              <div className="text-[10px] text-slate-400 mt-1">{formatDateTime(n.timestamp)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Seller Support Ticket & Chat */}
      <div className="lg:col-span-6 space-y-4">
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs"
        >
          <h2 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#168A55]" /> Raise Seller Support Ticket
          </h2>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Issue subject (e.g., Payout query, Inventory sync)"
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs"
          />
          <textarea
            rows={2}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue..."
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
          >
            Submit Seller Ticket
          </button>
        </form>

        {activeTicket && (
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#172B4D]">{activeTicket.id}: {activeTicket.subject}</span>
              <StatusBadge status={activeTicket.status} />
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto bg-[#F7F9F7] p-3 rounded-xl">
              {activeTicket.messages.map((m, i) => (
                <div key={i} className="text-xs">
                  <strong className={m.sender === 'user' ? 'text-[#168A55]' : 'text-[#172B4D]'}>
                    {m.sender === 'user' ? 'You' : 'Partner Support'}:
                  </strong>{' '}
                  {m.text}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reply.trim()) return;
                replyTicket(activeTicket.id, reply.trim(), 'user');
                setReply('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Reply to ticket..."
                className="flex-1 border border-[#E4EBE6] rounded-xl px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3 h-3" /> Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
