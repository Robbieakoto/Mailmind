import React, { useState, useEffect } from 'react';
import BriefingCard from './components/BriefingCard';
import EmailItem from './components/EmailItem';
import EmailDetailModal from './components/EmailDetailModal';
import CalendarWidget from './components/CalendarWidget';
import UserMenu from './components/UserMenu';
import ProfileModal from './components/ProfileModal';
import SettingsModal from './components/SettingsModal';
import { ActionType, CalendarEvent, Email, EmailStatus, UserProfile } from './types';
import { Search, Loader2, AlertTriangle, CheckCircle2, RefreshCw, X, Calendar } from 'lucide-react';
import { initGoogleAuth, loginToGoogle, fetchGmailMessages, fetchUserProfile, fetchCalendarEvents, createCalendarEvent } from './services/gmail';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false); // Track individual action loading
  const [error, setError] = useState<string | null>(null);
  
  // Initialize Dark Mode from localStorage or System Preference
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('mailmind_dark_mode');
      if (savedMode !== null) {
        return savedMode === 'true';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  
  // Start with EMPTY data, not mock data
  const [emails, setEmails] = useState<Email[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'focused' | 'other' | 'processed' | 'calendar'>('focused');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // User Profile State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'User',
    email: ''
  });
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Initialize Google Auth on mount
  useEffect(() => {
    // We check if google global exists periodically in case script loads late
    const interval = setInterval(() => {
      if ((window as any).google) {
        try {
          initGoogleAuth((token) => {
            setIsAuthenticated(true);
            handleLoadRealData(); // Load real data if auth succeeds
          });
        } catch (e) {
          console.error("Auth init error:", e);
        }
        clearInterval(interval);
      }
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Handle Dark Mode Side Effects
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('mailmind_dark_mode', String(darkMode));
  }, [darkMode]);

  const handleLoadRealData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch Real Data in Parallel
      const [realEmails, profile, realEvents] = await Promise.all([
        fetchGmailMessages(),
        fetchUserProfile(),
        fetchCalendarEvents()
      ]);
      setEmails(realEmails);
      setUserProfile(profile);
      setEvents(realEvents);
    } catch (err: any) {
      console.error(err);
      if (err.status === 'rejected') {
         // handle promise all settled if used, but here we use simple Promise.all for MVP
      }
      // If one fails, we still try to set what we got? 
      // For MVP, simplistic error handling:
      setError(err.message || 'Failed to load data. Please try refreshing.');
      
      // We can retry fetching partials or just leave it. 
      // If profile loaded but emails failed, we might want to show partial UI.
      // But let's keep it simple.
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    setError(null);
    try {
      loginToGoogle();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsUserMenuOpen(false);
    setEmails([]);
    setEvents([]);
    setUserProfile({ name: 'User', email: '' });
  };
  
  // Calculate daily stats based on current state
  const stats = {
    emailsScanned: emails.length,
    actionableItems: emails.filter(e => e.suggestedAction !== ActionType.NONE && e.status === EmailStatus.UNREAD).length,
    meetingsScheduled: events.length,
    timeSavedMinutes: 15 * events.length + 5 * emails.filter(e => e.status === EmailStatus.PROCESSED).length
  };

  const handleAction = async (email: Email, fromModal: boolean = false) => {
    // If it's a "Review" action and we are NOT in the modal yet, open the modal
    if (email.suggestedAction === ActionType.REVIEW_DOC && !fromModal) {
      setSelectedEmail(email);
      return;
    }

    setIsActionLoading(true);
    try {
      // Perform Action
      if (email.suggestedAction === ActionType.SCHEDULE_MEETING) {
        // Create actual event in Google Calendar
        // Use suggested time or default to next hour for MVP
        const nextHour = new Date();
        nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
        
        const newEvent = await createCalendarEvent(
          `Meeting: ${email.subject}`,
          nextHour,
          30
        );
        
        setEvents(prev => [...prev, newEvent]);
      }

      // Mark email as processed
      setEmails(prev => prev.map(e => 
        e.id === email.id ? { ...e, status: EmailStatus.PROCESSED } : e
      ));

      // If in modal, close modal
      if (fromModal) {
        setSelectedEmail(null);
      }
    } catch (err) {
      console.error("Action failed", err);
      alert("Failed to perform action. Please ensure you granted Calendar permissions.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleEmailClick = (email: Email) => {
    setSelectedEmail(email);
  };

  const filteredEmails = emails.filter(email => {
    // 1. Search Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        email.subject.toLowerCase().includes(query) || 
        email.sender.toLowerCase().includes(query) || 
        email.preview.toLowerCase().includes(query);
      
      if (!matchesSearch) return false;
    }

    // 2. Tab Filter
    if (activeTab === 'processed') return email.status === EmailStatus.PROCESSED;
    if (activeTab === 'calendar') return false; // Calendar view doesn't use filteredEmails
    
    // For Focused and Other, we only show UNREAD items
    if (email.status !== EmailStatus.UNREAD) return false;

    if (activeTab === 'focused') return email.suggestedAction !== ActionType.NONE;
    return email.suggestedAction === ActionType.NONE;
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 text-center mb-6">
            <div className="h-16 w-16 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-6">
              <span className="text-white font-bold text-2xl">MM</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome to Mailmind</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-8">Connect your Gmail account to let AI scan, prioritize, and schedule your emails automatically.</p>
            
            {error && (
               <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg text-sm mb-6 border border-red-100 dark:border-red-800 text-left">
                 <div className="font-semibold mb-1">Connection Failed</div>
                 {error}
               </div>
            )}

            <div className="space-y-3 mb-8">
              <button 
                onClick={handleLogin}
                className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 px-4 rounded-xl transition-all group shadow-sm hover:shadow-md"
              >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="h-6 w-6" alt="Google" />
                Connect with Gmail
              </button>
            </div>
            
            <div className="mt-6 text-xs text-slate-400 dark:text-slate-500">
              By connecting, you agree to our Privacy Policy.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-200">
      {/* Navigation Bar */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="bg-indigo-600 rounded-lg p-1.5 shrink-0">
                  <span className="text-white font-bold text-lg leading-none">MM</span>
                </div>
                {/* Hidden on small screens to save space for search bar */}
                <span className="font-bold text-xl text-slate-800 dark:text-white tracking-tight hidden sm:block">Mailmind</span>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
               <div className="relative group">
                 <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..." 
                  className="w-36 sm:w-64 pl-9 sm:pl-10 pr-8 sm:pr-10 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 dark:text-slate-200 transition-all placeholder-slate-500 dark:placeholder-slate-400"
                 />
                 <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
                 {searchQuery && (
                   <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500"
                   >
                     <X className="h-3.5 w-3.5" />
                   </button>
                 )}
               </div>
               
               {/* User Menu */}
               <div className="relative">
                 <button 
                   onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                   className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 ring-2 ring-white dark:ring-slate-800 cursor-pointer flex items-center justify-center text-white text-xs font-bold overflow-hidden"
                 >
                   {userProfile.picture ? (
                     <img src={userProfile.picture} alt="Profile" className="h-full w-full object-cover" />
                   ) : (
                     (userProfile.name || 'U').charAt(0)
                   )}
                 </button>
                 <UserMenu 
                   isOpen={isUserMenuOpen}
                   onClose={() => setIsUserMenuOpen(false)}
                   onLogout={handleLogout}
                   user={userProfile}
                   onProfileClick={() => setIsProfileModalOpen(true)}
                   onSettingsClick={() => setIsSettingsModalOpen(true)}
                 />
               </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Banner in Dashboard */}
        {error && (
           <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm border border-red-100 dark:border-red-800 flex items-start gap-3">
             <AlertTriangle className="h-5 w-5 shrink-0" />
             <div className="flex-1">
                <div className="font-semibold mb-1">Data Retrieval Issue</div>
                {error}
                <button onClick={() => handleLoadRealData()} className="block mt-2 font-medium underline hover:text-red-700 dark:hover:text-red-300">Try again</button>
             </div>
           </div>
        )}

        {/* Daily Briefing */}
        <BriefingCard stats={stats} userName={userProfile.name} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Email List / Main Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg p-1 shadow-sm border border-slate-200 dark:border-slate-800 overflow-x-auto transition-colors duration-200">
                <button 
                  onClick={() => setActiveTab('focused')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'focused' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                >
                  Focused Inbox
                  <span className="ml-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 py-0.5 px-2 rounded-full text-xs">
                    {emails.filter(e => e.suggestedAction !== ActionType.NONE && e.status === EmailStatus.UNREAD).length}
                  </span>
                </button>
                <button 
                   onClick={() => setActiveTab('other')}
                   className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'other' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                >
                  Other
                  <span className="ml-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 py-0.5 px-2 rounded-full text-xs">
                    {emails.filter(e => e.suggestedAction === ActionType.NONE && e.status === EmailStatus.UNREAD).length}
                  </span>
                </button>
                <button 
                   onClick={() => setActiveTab('processed')}
                   className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${activeTab === 'processed' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                >
                  Processed
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </button>
                
                {/* Mobile-only Schedule Tab */}
                <button 
                   onClick={() => setActiveTab('calendar')}
                   className={`lg:hidden px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${activeTab === 'calendar' ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                >
                  Schedule
                  <Calendar className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleLoadRealData()}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Refresh Emails"
                >
                  <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="space-y-4">
              {isActionLoading && (
                <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 p-3 rounded-lg flex items-center justify-center gap-2 text-sm animate-pulse">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing action...
                </div>
              )}
              
              {activeTab === 'calendar' ? (
                // Mobile Calendar View
                <div className="block lg:hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <CalendarWidget events={events} />
                </div>
              ) : (
                // Email List View
                isLoading && emails.length === 0 ? (
                  // Loading Skeleton
                  <div className="space-y-4">
                     {[1,2,3].map(i => (
                        <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 animate-pulse">
                          <div className="flex gap-4">
                             <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                             <div className="flex-1 space-y-3">
                                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
                                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                             </div>
                          </div>
                        </div>
                     ))}
                  </div>
                ) : filteredEmails.length > 0 ? (
                  filteredEmails.map(email => (
                    <EmailItem 
                      key={email.id} 
                      email={email} 
                      onAction={(e) => handleAction(e, false)}
                      onClick={() => handleEmailClick(email)}
                    />
                  ))
                ) : (
                  <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 transition-colors duration-200">
                    <div className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">
                      {searchQuery ? 'No matches found' : (activeTab === 'processed' ? 'No history yet' : 'All caught up!')}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400">
                      {searchQuery 
                        ? 'Try adjusting your search terms.' 
                        : (activeTab === 'processed' 
                          ? 'Emails you review or schedule will appear here.'
                          : `No ${activeTab} emails require your attention.`
                        )
                      }
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Calendar Sidebar (Desktop) */}
          <div className="hidden lg:block">
             <div className="sticky top-24">
               <CalendarWidget events={events} />
             </div>
          </div>

        </div>
      </main>

      {/* Email Detail Modal */}
      {selectedEmail && (
        <EmailDetailModal 
          email={selectedEmail} 
          onClose={() => setSelectedEmail(null)}
          onAction={(e) => handleAction(e, true)}
        />
      )}

      {/* Profile Modal */}
      {isProfileModalOpen && (
        <ProfileModal 
          user={userProfile}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <SettingsModal 
          onClose={() => setIsSettingsModalOpen(false)}
          isDarkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        />
      )}
    </div>
  );
}