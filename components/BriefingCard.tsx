import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Inbox, Clock } from 'lucide-react';
import { DailyStats } from '../types';

interface BriefingCardProps {
  stats: DailyStats;
  userName: string;
}

const BriefingCard: React.FC<BriefingCardProps> = ({ stats, userName }) => {
  const [greeting, setGreeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  });

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      let newGreeting = 'Good Evening';
      if (hour < 12) newGreeting = 'Good Morning';
      else if (hour < 18) newGreeting = 'Good Afternoon';
      
      setGreeting(newGreeting);
    };

    // Update immediately and then every minute to ensure accuracy if app stays open
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg mb-8 transition-colors duration-200">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-yellow-300" />
            {greeting}, {userName.split(' ')[0]}
          </h2>
          <p className="text-indigo-100 mt-1">Here is your AI-powered daily briefing.</p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
          <span className="font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-500/50 rounded-lg">
              <Inbox className="h-5 w-5" />
            </div>
            <span className="text-sm text-indigo-100">Scanned</span>
          </div>
          <p className="text-2xl font-bold">{stats.emailsScanned}</p>
        </div>

        <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-pink-500/50 rounded-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-sm text-indigo-100">Actionable</span>
          </div>
          <p className="text-2xl font-bold">{stats.actionableItems}</p>
        </div>

        <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-500/50 rounded-lg">
              <Calendar className="h-5 w-5" />
            </div>
            <span className="text-sm text-indigo-100">Scheduled</span>
          </div>
          <p className="text-2xl font-bold">{stats.meetingsScheduled}</p>
        </div>

        <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-500/50 rounded-lg">
              <Clock className="h-5 w-5" />
            </div>
            <span className="text-sm text-indigo-100">Saved</span>
          </div>
          <p className="text-2xl font-bold">{stats.timeSavedMinutes}m</p>
        </div>
      </div>
    </div>
  );
};

export default BriefingCard;