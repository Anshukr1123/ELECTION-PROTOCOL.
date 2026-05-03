/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  CalendarDays, 
  BookOpen, 
  HelpCircle, 
  User as UserIcon,
  LogOut,
  MapPin,
  Vote,
  ChevronRight,
  Info,
  Bell,
  ShieldAlert,
  Users,
  ShieldCheck
} from 'lucide-react';
import { auth, signInWithGoogle, signOutUser, useAuth } from './firebase';
import { getUserProfile, createUserProfile, UserProfile } from './services/election';
import { initializeElectionData } from './services/initData.ts';
import { useLanguage } from './contexts/LanguageContext';

// Components
import ChatInterface from './components/chat/ChatInterface';
import ElectionTimeline from './components/timeline/ElectionTimeline';
import StepByStepGuide from './components/guides/StepByStepGuide';
import QuizModule from './components/quiz/QuizModule';
import ProfileView from './components/profile/ProfileView';
import NotificationCenter from './components/notifications/NotificationCenter';
import MisinfoChecker from './components/misinfo/MisinfoChecker';
import VotingSimulator from './components/simulator/VotingSimulator';
import CandidatePanel from './components/candidates/CandidatePanel';
import TrustDashboard from './components/trust/TrustDashboard';

type Tab = 'chat' | 'timeline' | 'guide' | 'quiz' | 'profile' | 'factcheck' | 'simulator' | 'candidates' | 'trust';

export default function App() {
  const { t, language, setLanguage } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [loading, setLoading] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = useAuth(async (authUser) => {
      setUser(authUser);
      if (authUser) {
        // Initialize data only when signed in (to avoid permission errors)
        initializeElectionData();
        
        const userProfile = await getUserProfile(authUser.uid);
        if (!userProfile) {
          await createUserProfile(authUser.uid, authUser.displayName || 'Voter');
          const newP = await getUserProfile(authUser.uid);
          setProfile(newP as UserProfile);
        } else {
          setProfile(userProfile as UserProfile);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-2 border-white/10 border-t-white rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 sm:p-12 text-center relative overflow-hidden">
        {/* Subtle radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl w-full space-y-20 relative z-10"
        >
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-black shadow-[0_0_50px_rgba(255,255,255,0.1)]">
              <Vote className="w-8 h-8" />
            </div>
          </div>
          
          <div className="space-y-8">
            <h1 className="text-7xl md:text-9xl font-display font-medium tracking-tighter leading-[0.8] text-white">
              ELECTION <br/>
              <span className="text-zinc-500">PROTOCOL.</span>
            </h1>
            <p className="text-zinc-500 text-base md:text-lg max-w-lg mx-auto font-sans font-medium tracking-tight">
              An advanced AI interface for navigating the 2026 election cycle. Precise, unbiased, and integrated with official data grids.
            </p>
          </div>

          <div className="flex flex-col items-center gap-8">
            <button
              id="google-signin-button"
              onClick={signInWithGoogle}
              className="group flex items-center gap-6 bg-white text-black py-6 px-12 rounded-full font-display font-bold text-sm hover:invert transition-all active:scale-[0.98] uppercase tracking-[0.2em]"
            >
              Access System
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center gap-4">
              <span className="w-8 h-[1px] bg-zinc-800" />
              <p className="mono-label !text-zinc-600">Authorized Access Only</p>
              <span className="w-8 h-[1px] bg-zinc-800" />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col lg:flex-row max-w-7xl mx-auto border-x border-zinc-900 font-sans selection:bg-white selection:text-black">
      <NotificationCenter 
        user={user}
        userRegion={profile?.region || 'National'}
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex w-24 border-r border-zinc-900 flex-col items-center py-12 justify-between bg-black sticky top-0 h-screen">
        <div className="flex flex-col gap-12 items-center">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-black">
            <Vote className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-10 opacity-30">
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
          </div>
        </div>
        <div className="mono-label transform -rotate-180 mb-4" style={{ writingMode: 'vertical-rl' }}>
          System v2.6.01
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col h-screen bg-black">
        {/* Header */}
        <header className="bg-black/80 backdrop-blur-xl px-10 py-8 border-b border-zinc-900 flex items-center justify-between sticky top-0 z-20">
          <div className="flex flex-col">
            <h2 className="font-display font-bold text-2xl text-white tracking-tighter">Election.OS</h2>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-pulse" />
              <span className="mono-label">Verifying Grid Stability</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-500 hover:text-white transition-all text-[10px] font-mono tracking-widest uppercase"
            >
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>
            <button 
              onClick={() => setIsNotificationsOpen(true)}
              className="w-12 h-12 rounded-2xl border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white hover:border-white transition-all relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border border-black" />
            </button>
            <button 
              onClick={() => setActiveTab('profile')} 
              className={`w-12 h-12 rounded-2xl border transition-all flex items-center justify-center shadow-sm ${
                activeTab === 'profile' ? 'bg-white border-white text-black' : 'bg-transparent border-zinc-800 text-zinc-500 hover:border-zinc-400'
              }`}
            >
              <UserIcon className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="flex-1 overflow-y-auto"
            >
              <div className="max-w-4xl mx-auto w-full">
                {activeTab === 'chat' && <ChatInterface user={user} />}
                {activeTab === 'timeline' && <ElectionTimeline />}
                {activeTab === 'guide' && <StepByStepGuide />}
                {activeTab === 'quiz' && <QuizModule userId={user.uid} />}
                {activeTab === 'factcheck' && <MisinfoChecker />}
                {activeTab === 'simulator' && <VotingSimulator />}
                {activeTab === 'candidates' && <CandidatePanel />}
                {activeTab === 'trust' && <TrustDashboard />}
                {activeTab === 'profile' && <ProfileView user={user} />}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Navigation (Mobile/Tablet) */}
        <nav className="bg-black/95 backdrop-blur-xl border-t border-zinc-900 px-6 py-4 flex justify-around items-center sticky bottom-0 z-20 pb-10">
          <NavButton 
            id="nav-chat"
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
            icon={<MessageSquare className="w-6 h-6" />} 
            label={t('nav_chat')} 
          />
          <NavButton 
            id="nav-timeline"
            active={activeTab === 'timeline'} 
            onClick={() => setActiveTab('timeline')} 
            icon={<CalendarDays className="w-6 h-6" />} 
            label={t('nav_timeline')} 
          />
          <NavButton 
            id="nav-guide"
            active={activeTab === 'guide'} 
            onClick={() => setActiveTab('guide')} 
            icon={<BookOpen className="w-6 h-6" />} 
            label={t('nav_guide')} 
          />
          <NavButton 
            id="nav-quiz"
            active={activeTab === 'quiz'} 
            onClick={() => setActiveTab('quiz')} 
            icon={<HelpCircle className="w-6 h-6" />} 
            label={t('nav_quiz')} 
          />
          <NavButton 
            id="nav-factcheck"
            active={activeTab === 'factcheck'} 
            onClick={() => setActiveTab('factcheck')} 
            icon={<ShieldAlert className="w-6 h-6" />} 
            label={t('nav_audit')} 
          />
          <NavButton 
            id="nav-simulator"
            active={activeTab === 'simulator'} 
            onClick={() => setActiveTab('simulator')} 
            icon={<Vote className="w-6 h-6" />} 
            label={t('nav_evm')} 
          />
          <NavButton 
            id="nav-candidates"
            active={activeTab === 'candidates'} 
            onClick={() => setActiveTab('candidates')} 
            icon={<Users className="w-6 h-6" />} 
            label={t('nav_intel')} 
          />
          <NavButton 
            id="nav-trust"
            active={activeTab === 'trust'} 
            onClick={() => setActiveTab('trust')} 
            icon={<ShieldCheck className="w-6 h-6" />} 
            label={t('nav_trust')} 
          />
        </nav>
      </div>
    </div>
  );
}

function NavButton({ icon, label, active, onClick, id }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, id: string }) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={`relative flex flex-col items-center gap-2 p-2 transition-all ${active ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
    >
      <div className={`transition-all duration-500 ${active ? 'scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]' : 'scale-100'}`}>
        {icon}
      </div>
      <span className="text-[10px] font-mono uppercase tracking-[0.2em]">{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-indicator"
          className="absolute -top-4 w-6 h-1 bg-white rounded-full"
          transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
        />
      )}
    </button>
  );
}

