import React, { useState } from 'react';
import { HelpCircle, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUPPORT_FAQS } from '../../data/mockSupport';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { SupportTicket } from '../../types';
import { formatDateTime } from '../../utils/format';

export const SupportPage: React.FC = () => {
  const { tickets, orders, createTicket, replyTicket } = useApp();
  const [category, setCategory] = useState<SupportTicket['category']>('Order');
  const [orderId, setOrderId] = useState(orders[0]?.id || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [activeTicketId, setActiveTicketId] = useState(tickets[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  const activeTicket = tickets.find((t) => t.id === activeTicketId) || tickets[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const created = createTicket({ category, orderId, subject, message });
    setActiveTicketId(created.id);
    setSubject('');
    setMessage('');
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    replyTicket(activeTicket.id, replyText.trim(), 'user');
    setReplyText('');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#168A55] flex items-center justify-center">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            Customer Support & Help Centre
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Browse FAQs, raise a demo support ticket, or chat with simulated support.
          </p>
        </div>
      </div>

      {/* FAQs */}
      <div className="grid md:grid-cols-2 gap-4">
        {SUPPORT_FAQS.map((faq) => (
          <div key={faq.q} className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-1.5">
            <h3 className="font-bold text-sm text-[#172B4D]">{faq.q}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>

      {/* Create Ticket + Ticket Chat */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-xs"
        >
          <h2 className="font-display font-bold text-lg text-[#172B4D]">Create Support Ticket</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Issue Type</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              >
                {['Order', 'Delivery', 'Payment', 'Return', 'Refund', 'Product'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Related Order</label>
              <select
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              >
                <option value="">None</option>
                {orders.slice(0, 8).map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Subject *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Briefly describe the issue"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Message *</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Provide details..."
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold cursor-pointer"
          >
            Submit Support Ticket
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="font-display font-bold text-lg text-[#172B4D] flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-[#168A55]" /> Ticket History & Mock Chat
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTicketId(t.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    activeTicket?.id === t.id
                      ? 'bg-[#172B4D] text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {t.id}
                </button>
              ))}
            </div>
          </div>

          {activeTicket ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-sm text-[#172B4D]">{activeTicket.subject}</div>
                  <div className="text-slate-500">
                    {activeTicket.category} {activeTicket.orderId ? `• ${activeTicket.orderId}` : ''}
                  </div>
                </div>
                <StatusBadge status={activeTicket.status} />
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 space-y-3 max-h-64 overflow-y-auto">
                {activeTicket.messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl text-xs max-w-[85%] ${
                      m.sender === 'user'
                        ? 'ml-auto bg-[#168A55] text-white'
                        : 'bg-white border border-[#E4EBE6] text-slate-700'
                    }`}
                  >
                    <div>{m.text}</div>
                    <div
                      className={`text-[10px] mt-1 ${
                        m.sender === 'user' ? 'text-sky-100' : 'text-slate-400'
                      }`}
                    >
                      {formatDateTime(m.timestamp)}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </form>
            </div>
          ) : (
            <p className="text-xs text-slate-500">No support tickets yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};
