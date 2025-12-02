import React, { useState, useEffect } from 'react';
import { CalendarEvent } from '../types';
import { Clock } from 'lucide-react';

interface CalendarWidgetProps {
  events: CalendarEvent[];
}

const CalendarWidget: React.FC<CalendarWidgetProps> = ({ events }) => {
  // Sort events by time
  const sortedEvents = [...events].sort((a, b) => a.start.getTime() - b.start.getTime());
  const [freeTime, setFreeTime] = useState<string>('Calculating...');

  useEffect(() => {
    const calculateFreeSlots = () => {
      const now = new Date();
      
      // Define working hours: 9 AM to 6 PM
      const workStart = new Date();
      workStart.setHours(9, 0, 0, 0);
      
      const workEnd = new Date();
      workEnd.setHours(18, 0, 0, 0); // 6 PM

      // Calculate "Free slots available" as remaining time today
      // Start counting from NOW, but not earlier than 9 AM.
      const windowStart = now > workStart ? now : workStart;
      const windowEnd = workEnd;

      // If the work day is over
      if (windowStart >= windowEnd) {
        setFreeTime('0 hrs');
        return;
      }

      const totalWindowMs = windowEnd.getTime() - windowStart.getTime();

      // Get relevant events that overlap with our remaining window
      const relevantEvents = events
        .filter(e => e.end > windowStart && e.start < windowEnd)
        .map(e => ({
          // Clip event to the window
          start: e.start < windowStart ? windowStart : e.start,
          end: e.end > windowEnd ? windowEnd : e.end
        }))
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      // Merge overlapping intervals to avoid double counting busy time
      const mergedEvents = [];
      if (relevantEvents.length > 0) {
        let current = relevantEvents[0];
        for (let i = 1; i < relevantEvents.length; i++) {
          const next = relevantEvents[i];
          if (next.start.getTime() < current.end.getTime()) {
            // Overlap exists, extend the current end if the next one ends later
            current.end = new Date(Math.max(current.end.getTime(), next.end.getTime()));
          } else {
            mergedEvents.push(current);
            current = next;
          }
        }
        mergedEvents.push(current);
      }

      const occupiedMs = mergedEvents.reduce((acc, curr) => acc + (curr.end.getTime() - curr.start.getTime()), 0);
      const freeMs = Math.max(0, totalWindowMs - occupiedMs);
      const hours = Math.round((freeMs / (1000 * 60 * 60)) * 10) / 10;
      
      setFreeTime(`${hours} hrs`);
    };

    calculateFreeSlots();
    // Recalculate every minute to keep "remaining time" accurate
    const interval = setInterval(calculateFreeSlots, 60000);
    return () => clearInterval(interval);
  }, [events]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 h-full transition-colors duration-200">
      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
        <Clock className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
        Schedule for Today
      </h3>

      <div className="space-y-4">
        {/* Time notches */}
        <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-3 space-y-6 pb-2">
          {sortedEvents.length === 0 ? (
            <div className="pl-6 text-sm text-slate-400 py-4 italic">No events today</div>
          ) : (
            sortedEvents.map((event) => (
              <div key={event.id} className="relative pl-6">
                {/* Timeline dot */}
                <div className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-4 border-white dark:border-slate-900 ${event.type === 'meeting' ? 'bg-indigo-500' : 'bg-emerald-500'} shadow-sm`}></div>
                
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-default">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">
                      {event.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                    </span>
                    <span className="text-xs text-slate-400">
                      {Math.round((event.end.getTime() - event.start.getTime()) / 60000)} min
                    </span>
                  </div>
                  <h4 className="text-sm font-medium text-slate-800 dark:text-slate-200">{event.title}</h4>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>Free slots available (until 6 PM)</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">{freeTime}</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarWidget;