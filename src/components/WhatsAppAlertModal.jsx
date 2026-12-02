import React, { useState } from 'react';
import { 
  X, 
  MessageCircle, 
  Check, 
  Bell, 
  ShieldCheck, 
  ExternalLink,
  Copy,
  CheckCircle2
} from 'lucide-react';

const CHANNEL_URL = "https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=header_modal";

export default function WhatsAppAlertModal({ onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(CHANNEL_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div 
        className="bg-white rounded-3xl max-w-md w-full flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* WhatsApp Branded Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white relative">
          <div className="flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/20 text-emerald-100 mb-2">
                <MessageCircle className="w-3.5 h-3.5" />
                Official WhatsApp Channel • 100% Free
              </div>
              <h2 className="text-xl sm:text-2xl font-black">
                Never Miss a Contest Deadline
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                Curated Olympiads, scholarships & fests delivered right to your WhatsApp.
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-emerald-200 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer shrink-0 ml-2"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5">
          
          {/* Visual QR & Channel Card */}
          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-100 p-4 flex flex-col items-center text-center">
            
            {/* Clean QR Frame */}
            <div className="w-40 h-40 bg-white p-2 rounded-2xl shadow-sm border border-emerald-200 mb-3 flex items-center justify-center">
              <img 
                src="/whatsapp-qr-clean.png" 
                alt="Myark WhatsApp Channel QR Code" 
                className="w-full h-full object-contain rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100/90 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified Channel • Myark
              </div>
              <h3 className="text-base font-extrabold text-slate-900 pt-1">
                Follow Myark on WhatsApp
              </h3>
              <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
                Scan with your phone camera or tap the button below to follow the channel in 1 tap.
              </p>
            </div>

            {/* Copy Link Button */}
            <button
              onClick={handleCopyLink}
              className="mt-3 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs hover:border-slate-300 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Channel Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Channel Link</span>
                </>
              )}
            </button>
          </div>

          {/* Privacy & Zero-Spam Guarantees */}
          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                100% Private
              </div>
              <p className="text-slate-500 leading-normal">
                Your phone number is completely hidden from other followers and admins.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <Bell className="w-4 h-4 text-amber-500 shrink-0" />
                Zero Spam
              </div>
              <p className="text-slate-500 leading-normal">
                Only verified deadline reminders 3 days before cutoff. No group chatter.
              </p>
            </div>
          </div>

          {/* Primary Action Button */}
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-98 shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Follow Myark Channel on WhatsApp</span>
            <ExternalLink className="w-4 h-4 ml-0.5" />
          </a>

        </div>

      </div>
    </div>
  );
}
