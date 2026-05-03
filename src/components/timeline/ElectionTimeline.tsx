import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Bell, MapPin, ChevronRight, CheckCircle2, Clock, Info } from 'lucide-react';
import { getElectionDates, ElectionDate } from '../../services/election';

export default function ElectionTimeline() {
  const [dates, setDates] = useState<ElectionDate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDates = async () => {
      const data = await getElectionDates();
      if (data.length === 0) {
        // Mock data if Firestore is empty
        const mockDates: ElectionDate[] = [
          {
            id: '1',
            event: 'Voter Registration Starts',
            date: new Date('2026-06-01').toISOString(),
            region: 'National',
            description: 'Begin registering to vote for the upcoming general elections.',
            type: 'registration'
          },
          {
            id: '2',
            event: 'Registration Deadline',
            date: new Date('2026-08-31').toISOString(),
            region: 'National',
            description: 'Last day to submit your registration application.',
            type: 'registration'
          },
          {
            id: '3',
            event: 'Voter List Publication',
            date: new Date('2026-09-15').toISOString(),
            region: 'National',
            description: 'Verify your name in the final published voter list.',
            type: 'general'
          },
          {
            id: '4',
            event: 'General Election Day',
            date: new Date('2026-11-05').toISOString(),
            region: 'National',
            description: 'Cast your vote at your designated polling station.',
            type: 'voting'
          },
          {
            id: '5',
            event: 'Results Declaration',
            date: new Date('2026-11-10').toISOString(),
            region: 'National',
            description: 'Official results are announced by the Election Commission.',
            type: 'results'
          }
        ];
        setDates(mockDates);
      } else {
        setDates(data);
      }
      setLoading(false);
    };
    fetchDates();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 text-zinc-600">
        <Clock className="w-8 h-8 animate-spin mb-6 opacity-20" />
        <p className="mono-label animate-pulse">Synchronizing Data...</p>
      </div>
    );
  }

  return (
    <div className="p-10 bg-black min-h-full">
      <div className="mb-20">
        <h3 className="mono-label mb-3">Protocol Cycle 2026</h3>
        <h2 className="text-5xl md:text-7xl font-display font-medium text-white leading-[0.85] tracking-tighter">Event <br/><span className="text-zinc-500">Milestones</span></h2>
        <p className="text-zinc-500 mt-6 max-w-sm font-sans font-medium tracking-tight">Stay informed about critical registration and voting milestones.</p>
      </div>

      <div className="relative space-y-20 before:absolute before:left-6 before:top-2 before:bottom-2 before:w-px before:bg-zinc-900">
        {dates.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative pl-20"
          >
            {/* Index Counter */}
            <div className={`absolute left-0 top-0 w-12 h-12 rounded-xl border border-zinc-800 bg-black flex items-center justify-center z-10 font-mono text-sm ${
              item.type === 'registration' ? 'text-white border-zinc-600' : 'text-zinc-600'
            }`}>
              {String(index + 1).padStart(2, '0')}
            </div>

            <div className="pt-2">
              <div className="flex justify-between items-baseline mb-4">
                <span className="mono-label !text-zinc-500">
                  {new Date(item.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="text-[9px] font-mono bg-zinc-900 text-zinc-500 px-3 py-1 rounded-full border border-zinc-800 uppercase tracking-widest">
                  {item.region}
                </span>
              </div>
              <h3 className="text-3xl font-display font-bold text-white mb-3 tracking-tight">{item.event}</h3>
              <p className="text-base text-zinc-500 leading-relaxed max-w-md font-sans font-medium">{item.description}</p>
              
              <button className="mt-8 flex items-center gap-4 text-white group">
                <div className="w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                   <Bell className="w-3.5 h-3.5" />
                </div>
                <span className="mono-label group-hover:text-white transition-colors">Alert Protocol</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
