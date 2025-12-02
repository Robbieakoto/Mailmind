import React from 'react';
import { CalendarPlus, CheckCircle2, DollarSign, FileText, MessageSquare, AlertCircle } from 'lucide-react';
import { ActionType, Email } from '../types';

interface EmailItemProps {
  email: Email;
  onAction: (email: Email) => void;
  onClick: () => void;
}

const getActionIcon = (type: ActionType) => {
  switch (type) {
    case ActionType.SCHEDULE_MEETING: return <CalendarPlus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
    case ActionType.PAYMENT: return <DollarSign className="h-5 w-5 text-rose-600 dark:text-rose-400" />;
    case ActionType.REVIEW_DOC: return <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
    case ActionType.REPLY_URGENT: return <MessageSquare className="h-5 w-5 text-orange-600 dark:text-orange-400" />;
    default: return <CheckCircle2 className="h-5 w-5 text-slate-400 dark:text-slate-500" />;
  }
};

const getActionLabel = (type: ActionType) => {
  switch (type) {
    case ActionType.SCHEDULE_MEETING: return 'Schedule';
    case ActionType.PAYMENT: return 'Pay Now';
    case ActionType.REVIEW_DOC: return 'Review';
    case ActionType.REPLY_URGENT: return 'Reply';
    default: return 'Archive';
  }
};

const EmailItem: React.FC<EmailItemProps> = ({ email, onAction, onClick }) => {
  const isActionable = email.suggestedAction !== ActionType.NONE;

  return (
    <div 
      onClick={onClick}
      className={`group relative bg-white dark:bg-slate-900 p-5 rounded-xl border transition-all duration-200 hover:shadow-md cursor-pointer ${isActionable ? 'border-indigo-100 dark:border-indigo-900/50' : 'border-gray-100 dark:border-slate-800 opacity-75 hover:opacity-100'}`}
    >
      {isActionable && (
        <div className="absolute -top-3 -right-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 ring-4 ring-white dark:ring-slate-950">
            <AlertCircle className="h-3.5 w-3.5 text-white" />
          </span>
        </div>
      )}

      <div className="flex gap-4">
        <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold shrink-0">
          {email.sender.charAt(0)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate pr-4">{email.sender}</h3>
            <span className="text-xs text-gray-400 dark:text-slate-500 whitespace-nowrap">
              {email.receivedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          
          <h4 className="text-sm font-medium text-gray-800 dark:text-slate-200 mb-1">{email.subject}</h4>
          <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-2 mb-3">{email.preview}</p>
          
          {isActionable && (
            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-3 flex items-center justify-between mt-3 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors">
              <div className="flex items-center gap-2">
                <SparklesIcon />
                <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">{email.aiReasoning}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation(); // Prevent opening modal if clicking specific action button unless handled by parent
                  onAction(email);
                }}
                className="flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-md shadow-sm border border-indigo-100 dark:border-indigo-900 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-700 active:bg-indigo-100 transition-colors"
              >
                {getActionIcon(email.suggestedAction)}
                {getActionLabel(email.suggestedAction)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SparklesIcon = () => (
  <svg className="h-4 w-4 text-indigo-500 dark:text-indigo-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 3V5M12 19V21M5 12H3M21 12H19M18.364 5.636L16.95 7.05M7.05 16.95L5.636 18.364M18.364 18.364L16.95 16.95M7.05 7.05L5.636 5.636" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default EmailItem;