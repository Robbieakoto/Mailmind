import React from 'react';
import { X, Mail, Shield, CheckCircle2, User } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileModalProps {
  user: UserProfile;
  onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>
      
      {/* Modal Content */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200 transition-colors duration-200">
        
        {/* Header Background */}
        <div className="h-32 bg-indigo-600 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile Info */}
        <div className="px-8 pb-8">
          <div className="relative -mt-12 mb-6">
            <div className="h-24 w-24 rounded-full bg-white dark:bg-slate-900 p-1 shadow-lg inline-block transition-colors">
              {user.picture ? (
                <img 
                  src={user.picture} 
                  alt={user.name} 
                  className="h-full w-full rounded-full object-cover" 
                />
              ) : (
                <div className="h-full w-full rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 text-3xl font-bold">
                  {user.name.charAt(0)}
                </div>
              )}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-6">
            <Mail className="h-4 w-4" />
            <span>{user.email}</span>
          </div>

          {/* Account Details */}
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Account Status</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Active
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <Shield className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <span>Mailmind Basic Plan</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
              <div className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-3">Connected Services</div>
              <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="h-5 w-5" alt="Google" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">Gmail</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Read & Write Access</div>
                </div>
                <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
              </div>
            </div>
          </div>
          
          <div className="mt-8">
            <button 
              onClick={onClose}
              className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white py-2.5 rounded-xl font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;