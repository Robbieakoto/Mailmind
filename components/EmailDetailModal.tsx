import React, { useEffect } from 'react';
import { X, Sparkles, Calendar, DollarSign, FileText, MessageSquare, ArrowRight, Trash2, Clock } from 'lucide-react';
import { Email, ActionType } from '../types';

interface EmailDetailModalProps {
  email: Email;
  onClose: () => void;
  onAction: (email: Email) => void;
}

const EmailDetailModal: React.FC<EmailDetailModalProps> = ({ email, onClose, onAction }) => {
  
  // Lock background scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const getActionLabel = (type: ActionType) => {
    switch (type) {
      case ActionType.SCHEDULE_MEETING: return 'Schedule Meeting';
      case ActionType.PAYMENT: return 'Process Payment';
      case ActionType.REVIEW_DOC: return 'Mark as Reviewed';
      case ActionType.REPLY_URGENT: return 'Send Reply';
      default: return 'Archive';
    }
  };

  const getActionIcon = (type: ActionType) => {
    switch (type) {
      case ActionType.SCHEDULE_MEETING: return <Calendar className="h-4 w-4" />;
      case ActionType.PAYMENT: return <DollarSign className="h-4 w-4" />;
      case ActionType.REVIEW_DOC: return <FileText className="h-4 w-4" />;
      case ActionType.REPLY_URGENT: return <MessageSquare className="h-4 w-4" />;
      default: return <Trash2 className="h-4 w-4" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>
      
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] md:h-[85vh] flex flex-col md:flex-row overflow-hidden animate-in fade-in zoom-in-95 duration-200 transition-colors duration-200">
        
        {/* Left Side: Email Content */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-white transition-colors">
          {/* Header */}
          <div className="px-5 py-4 md:px-8 md:py-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            <div className="flex justify-between items-start mb-4 pr-8 md:pr-0">
              <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-tight line-clamp-2">{email.subject}</h1>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold shrink-0">
                  {email.sender.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-white truncate text-sm md:text-base">{email.sender}</div>
                  <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400">to me</div>
                </div>
              </div>
              <div className="text-xs md:text-sm text-slate-400 dark:text-slate-500 whitespace-nowrap ml-2">
                {email.receivedAt.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </div>
            </div>
          </div>

          {/* Body - Iframe for HTML Rendering */}
          <div className="flex-1 overflow-hidden relative bg-white">
            {email.body ? (
              <iframe 
                srcDoc={email.body}
                className="w-full h-full border-none block"
                title="Email Content"
                sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin"
              />
            ) : (
              <div className="p-8 text-slate-400 italic">No content available.</div>
            )}
          </div>
        </div>

        {/* Right Side: AI Panel */}
        <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-800/50 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 max-h-[35vh] md:max-h-none">
          <div className="p-4 md:p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold mb-1">
              <Sparkles className="h-5 w-5" />
              <span>Mailmind AI</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Analysis & Actions</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
            {/* Reasoning Card */}
            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 border border-indigo-100 dark:border-indigo-900/50">
              <h3 className="text-xs font-semibold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider mb-2">Why this matters</h3>
              <p className="text-sm text-indigo-900 dark:text-indigo-100 leading-relaxed">
                {email.aiReasoning}
              </p>
            </div>

            {/* Suggested Time */}
            {email.suggestedTime && (
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                 <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
                   <Clock className="h-4 w-4" />
                   <span className="text-xs font-medium uppercase">Suggested Time</span>
                 </div>
                 <div className="font-semibold text-slate-800 dark:text-white">
                   {email.suggestedTime}
                 </div>
              </div>
            )}

            {/* Context Actions */}
            <div className="pb-4">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Recommended Action</h3>
              <button 
                onClick={() => onAction(email)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-sm transition-all active:scale-95 text-sm md:text-base"
              >
                {getActionIcon(email.suggestedAction)}
                {getActionLabel(email.suggestedAction)}
              </button>
              
              <button 
                onClick={onClose}
                className="w-full mt-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 p-3 rounded-xl flex items-center justify-center gap-2 font-medium transition-colors text-sm md:text-base"
              >
                Skip for now
              </button>
            </div>
          </div>

          <div className="hidden md:block p-3 md:p-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400 shrink-0">
            AI can make mistakes. Please verify important details.
          </div>
        </div>

        {/* Close Button (Absolute) */}
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 transition-colors z-10 md:hidden shadow-sm"
        >
          <X className="h-5 w-5" />
        </button>

      </div>
    </div>
  );
};

export default EmailDetailModal;