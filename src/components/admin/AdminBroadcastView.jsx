import React, { useState } from 'react';
import { Copy, Check, Send, MessageCircle } from 'lucide-react';

export default function AdminBroadcastView({ opportunities }) {
  const [selectedId, setSelectedId] = useState(() => opportunities[0]?.id || '');
  const [copied, setCopied] = useState(false);

  const target =
    opportunities.find((o) => o.id === selectedId) || opportunities[0];

  const message = target
    ? `🔔 *Myark alert · ${target.gradeRange || 'All Classes'}*\n\n📌 *${target.title}*\n🏢 Organizer: ${target.organizer}\n🏆 Prize: ${target.prizeSummary || target.prize || 'Certificates & Awards'}\n💰 Entry fee: ${target.feeAmount === 0 ? 'Free' : `₹${target.feeAmount}`}\n⏳ Deadline: ${target.deadline || 'Check portal'}\n\n👉 Check fit & apply: https://getmyark.com/o/${target.id}/\n\nShare with students, parents, and teachers.`
    : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
          WhatsApp alerts
        </h1>
        <p className="text-xs text-[#6B667A] mt-0.5">
          Generate formatted broadcast alerts for student and parent WhatsApp communities.
        </p>
      </div>

      <div className="border border-[#EAEAEF] rounded-xl p-5 bg-white space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
            Select opportunity to broadcast
          </label>
          <select
            value={target?.id || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] bg-white focus:outline-none focus:border-[#10B981]"
          >
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title} ({o.deadline || 'No deadline'})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl bg-[#F4F8F5] border border-[#DCE8DF] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132] mb-2">
            <MessageCircle className="w-4 h-4" />
            WhatsApp Preview
          </div>
          <pre className="whitespace-pre-wrap font-sans text-xs text-[#1E293B] leading-relaxed">
            {message}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E2E2EA] bg-white hover:bg-[#F8F8FA] text-xs font-semibold text-[#0F1A33] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy message
              </>
            )}
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            Open in WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
