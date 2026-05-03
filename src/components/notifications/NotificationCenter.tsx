import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Calendar, MapPin, ClipboardList, CheckSquare, Info, Clock, CheckCircle2 } from 'lucide-react';
import { User } from 'firebase/auth';
import { 
  subscribeToNotifications, 
  subscribeToPersonalInbox, 
  AppNotification, 
  markNotificationAsRead,
  ElectionDate,
  getElectionDates
} from '../../services/election';

export default function NotificationCenter({ user, userRegion, isOpen, onClose }: { 
  user: User; 
  userRegion: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [inbox, setInbox] = useState<AppNotification[]>([]);
  const [electionDates, setElectionDates] = useState<ElectionDate[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const unsubSys = subscribeToNotifications(user.uid, userRegion, setNotifications);
    const unsubInbox = subscribeToPersonalInbox(user.uid, setInbox);
    
    getElectionDates().then(setElectionDates);

    return () => {
      unsubSys();
      unsubInbox();
    };
  }, [user.uid, userRegion, isOpen]);

  const allNotifications = [...inbox, ...notifications].sort((a, b) => 
    (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0)
  );

  const unreadCount = inbox.filter(n => !n.isRead).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'registration': return <ClipboardList className="w-4 h-4" />;
      case 'voting': return <CheckSquare className="w-4 h-4" />;
      case 'booth': return <MapPin className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-zinc-950 border-l border-zinc-900 z-[70] flex flex-col shadow-2xl"
          >
            <div className="p-8 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Bell className="w-6 h-6 text-white" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-zinc-950" />
                  )}
                </div>
                <h2 className="text-xl font-display font-bold text-white tracking-tight">Signal Center</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-zinc-900 rounded-xl text-zinc-500 hover:text-white transition-all outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Event Countdowns */}
              {electionDates.length > 0 && (
                <div className="space-y-4">
                  <h3 className="mono-label !text-zinc-600 px-2 tracking-[0.2em]">Live Protocols</h3>
                  <div className="grid gap-3">
                    {electionDates.slice(0, 2).map((date) => (
                      <EventCountdown key={date.id} event={date} />
                    ))}
                  </div>
                </div>
              )}

              {/* Notification List */}
              <div className="space-y-4">
                <h3 className="mono-label !text-zinc-600 px-2 tracking-[0.15em]">Communication Feed</h3>
                {allNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-16 h-16 bg-zinc-900 rounded-[2rem] flex items-center justify-center mb-4">
                      <Bell className="w-6 h-6 text-zinc-700" />
                    </div>
                    <p className="text-zinc-500 text-sm font-sans">No active signals found in your region.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {allNotifications.map((notif) => (
                      <div 
                        key={notif.id}
                        className={`p-5 rounded-[2rem] border transition-all ${
                          notif.isRead === false 
                            ? 'bg-white/5 border-white/20' 
                            : 'bg-zinc-900/30 border-transparent'
                        }`}
                        onClick={() => {
                          if (notif.isRead === false) {
                            markNotificationAsRead(user.uid, notif.id);
                          }
                        }}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`p-2.5 rounded-xl ${
                            notif.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                            notif.type === 'registration' ? 'bg-emerald-500/10 text-emerald-400' :
                            'bg-zinc-800 text-zinc-500'
                          }`}>
                            {getIcon(notif.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <h4 className="text-sm font-bold text-white truncate">{notif.title}</h4>
                              <span className="text-[9px] font-mono text-zinc-500 whitespace-nowrap">
                                {notif.timestamp ? new Date(notif.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                              {notif.body}
                            </p>
                            {notif.priority === 'high' && (
                              <div className="mt-3 flex items-center gap-2 text-[10px] mono-label text-red-500">
                                <Clock className="w-3 h-3" />
                                Action Required Immediately
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 border-t border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
              <p className="text-[10px] text-center text-zinc-700 font-mono tracking-widest uppercase">
                Secure Election Signal Protocol v4.0
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function EventCountdown({ event }: { event: ElectionDate }) {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const target = new Date(event.date.seconds * 1000);
    
    const timer = setInterval(() => {
      const now = new Date();
      const diff = target.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeLeft(null);
        clearInterval(timer);
        return;
      }

      setTimeLeft({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / 1000 / 60) % 60),
        s: Math.floor((diff / 1000) % 60)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [event.date]);

  if (!timeLeft) return null;

  return (
    <div className="p-5 rounded-[2rem] bg-zinc-900 border border-zinc-800 relative overflow-hidden group hover:border-zinc-500 transition-all">
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-500">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-[10px] font-mono tracking-wider uppercase">{event.event}</span>
          </div>
          {timeLeft.d <= 3 && (
            <span className="bg-red-500/20 text-red-400 text-[8px] mono-label px-2 py-0.5 rounded-full">Urgent</span>
          )}
        </div>
        
        <div className="flex justify-between items-end">
          <div className="flex gap-4">
            <TimeUnit value={timeLeft.d} label="DAYS" />
            <TimeUnit value={timeLeft.h} label="HRS" />
            <TimeUnit value={timeLeft.m} label="MIN" />
          </div>
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-black">
             <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-3xl rounded-full" />
    </div>
  );
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-2xl font-display font-bold text-white leading-none mb-1">
        {value.toString().padStart(2, '0')}
      </span>
      <span className="text-[8px] font-mono text-zinc-600 tracking-tighter uppercase">{label}</span>
    </div>
  );
}
