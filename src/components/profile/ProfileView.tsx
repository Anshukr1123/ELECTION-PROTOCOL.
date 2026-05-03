import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  LogOut, 
  MapPin, 
  Languages, 
  ShieldCheck, 
  Award,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  CreditCard,
  Bell,
  ToggleLeft as Toggle,
  ToggleRight as ToggleOn,
  ZapOff
} from 'lucide-react';
import { signOutUser } from '../../firebase';
import { getUserProfile, updateUserProfile, UserProfile } from '../../services/election';
import { useDataMode } from '../../hooks/useDataMode';

export default function ProfileView({ user }: { user: User }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const { isLowData, setIsLowData } = useDataMode();

  useEffect(() => {
    const fetchProfile = async () => {
      const data = await getUserProfile(user.uid);
      setProfile(data as UserProfile);
    };
    fetchProfile();
  }, [user.uid]);

  const toggleStatus = async (field: keyof UserProfile) => {
    if (!profile) return;
    const newValue = !profile[field];
    setProfile({ ...profile, [field]: newValue });
    await updateUserProfile(user.uid, { [field]: newValue });
  };

  const toggleNotification = async (type: string) => {
    if (!profile) return;
    const settings = profile.notificationSettings || {
      registration: true,
      voting: true,
      booth: true,
      system: true
    };
    const newSettings = { ...settings, [type]: !settings[type as keyof typeof settings] };
    setProfile({ ...profile, notificationSettings: newSettings });
    await updateUserProfile(user.uid, { notificationSettings: newSettings });
  };

  const stats = [
    { label: 'System Access', value: 'Level 1', icon: <ShieldCheck className="w-5 h-5" />, color: 'text-emerald-500' },
    { label: 'Knowledge Score', value: profile?.completedQuizzes?.length || 0, icon: <Award className="w-5 h-5" />, color: 'text-blue-500' },
    { label: 'Protocol Status', value: profile?.isRegistered ? 'Ready' : 'Incomplete', icon: <Info className="w-5 h-5" />, color: profile?.isRegistered ? 'text-emerald-500' : 'text-zinc-500' },
  ];

  return (
    <div className="p-8 bg-black min-h-full">
      <div className="flex flex-col items-center mb-16 pt-12">
        <div className="relative group">
          <img 
            src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=fff&color=000`} 
            alt="Profile" 
            className="w-32 h-32 rounded-[2.5rem] object-cover border border-zinc-800 shadow-2xl transition-all group-hover:scale-105 group-hover:border-zinc-400"
          />
          <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white rounded-2xl border-4 border-black flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-6 h-6 text-black" />
          </div>
        </div>
        <h2 className="text-4xl font-display font-medium text-white mt-10 tracking-tight">{user.displayName}</h2>
        <p className="mono-label !text-zinc-500 mt-2">{user.email}</p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-16">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-zinc-900/50 p-8 rounded-[2rem] border border-zinc-800 flex flex-col items-center gap-3 text-center transition-all hover:bg-zinc-900 hover:border-zinc-700">
            <div className={`p-2 rounded-xl mb-1 ${stat.color} bg-white/5`}>
              {stat.icon}
            </div>
            <span className="text-[10px] font-mono font-medium text-zinc-500 uppercase tracking-widest">{stat.label}</span>
            <span className="text-xl font-display font-bold text-white">{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="space-y-6 mb-16">
        <h3 className="mono-label !text-zinc-600 px-6 mb-6">User Protocol States</h3>
        
        <button 
          onClick={() => toggleStatus('isRegistered')}
          className="w-full bg-zinc-900/50 p-6 rounded-[2.5rem] border border-zinc-800 flex items-center justify-between group hover:bg-zinc-900 hover:border-zinc-600 transition-all"
        >
          <div className="flex items-center gap-5">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${profile?.isRegistered ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
              {profile?.isRegistered ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            </div>
            <div className="text-left">
              <h4 className="font-display font-bold text-white text-lg">Registration Status</h4>
              <p className="text-xs text-zinc-500 font-medium">{profile?.isRegistered ? 'Voter Enrollment Verified' : 'Action Required: Register to Vote'}</p>
            </div>
          </div>
          <div className={`px-4 py-1.5 rounded-full text-[10px] mono-label ${profile?.isRegistered ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
            {profile?.isRegistered ? 'REGISTERED' : 'NOT REGISTERED'}
          </div>
        </button>

        <button 
          onClick={() => toggleStatus('hasVoterId')}
          className="w-full bg-zinc-900/50 p-6 rounded-[2.5rem] border border-zinc-800 flex items-center justify-between group hover:bg-zinc-900 hover:border-zinc-600 transition-all"
        >
          <div className="flex items-center gap-5">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${profile?.hasVoterId ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-600'}`}>
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h4 className="font-display font-bold text-white text-lg">Voter ID Status</h4>
              <p className="text-xs text-zinc-500 font-medium">{profile?.hasVoterId ? 'Identity Document Linked' : 'Document Acquisition Pending'}</p>
            </div>
          </div>
          <div className={`px-4 py-1.5 rounded-full text-[10px] mono-label ${profile?.hasVoterId ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-500'}`}>
            {profile?.hasVoterId ? 'ISSUED' : 'MISSING'}
          </div>
        </button>

        <button className="w-full bg-zinc-900/50 p-6 rounded-[2.5rem] border border-zinc-800 flex items-center justify-between group hover:bg-zinc-900 hover:border-zinc-600 transition-all">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-zinc-800/10 rounded-2xl flex items-center justify-center group-hover:bg-zinc-800 transition-colors">
              <MapPin className="text-zinc-600 w-6 h-6" />
            </div>
            <div className="text-left">
              <h4 className="font-display font-bold text-white text-lg">Legislative Region</h4>
              <p className="text-xs text-zinc-500 font-medium">{profile?.region || 'Detecting Area...'}</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-zinc-800 group-hover:text-white transition-colors" />
        </button>
      </div>

      <div className="space-y-6 mb-16">
        <h3 className="mono-label !text-zinc-600 px-6 mb-6">Signal Preferences</h3>
        
        <div className="bg-zinc-900/40 rounded-[2.5rem] border border-zinc-900 divide-y divide-zinc-900 overflow-hidden">
          <div className="p-6 flex items-center justify-between hover:bg-zinc-900/40 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLowData ? 'bg-amber-500/10 text-amber-500' : 'text-zinc-700'}`}>
                <ZapOff className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-medium text-zinc-300 block">Low Data Mode</span>
                <span className="text-[10px] text-zinc-500 font-mono">Disables animations and media assets</span>
              </div>
            </div>
            <button 
              onClick={() => setIsLowData(!isLowData)}
              className={`transition-colors ${isLowData ? 'text-amber-500' : 'text-zinc-700'}`}
            >
              {isLowData ? <ToggleOn className="w-8 h-8" /> : <Toggle className="w-8 h-8" />}
            </button>
          </div>

          {['registration', 'voting', 'booth', 'system'].map((type) => {
            const isEnabled = profile?.notificationSettings?.[type as keyof typeof profile.notificationSettings] ?? true;
            return (
              <div key={type} className="p-6 flex items-center justify-between hover:bg-zinc-900/40 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEnabled ? 'bg-white/5 text-white' : 'text-zinc-700'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-zinc-300 capitalize">{type} Alerts</span>
                </div>
                <button 
                  onClick={() => toggleNotification(type)}
                  className={`transition-colors ${isEnabled ? 'text-emerald-500' : 'text-zinc-700'}`}
                >
                  {isEnabled ? <ToggleOn className="w-8 h-8" /> : <Toggle className="w-8 h-8" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <button
          onClick={signOutUser}
          className="w-full flex items-center justify-center gap-3 p-6 bg-zinc-900 text-zinc-500 rounded-full font-mono text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all border border-zinc-800 hover:border-white"
        >
          <LogOut className="w-4 h-4" />
          End Session
        </button>
      </div>

      <div className="mt-20 text-center">
        <p className="text-[10px] text-zinc-700 font-mono uppercase tracking-[0.4em] mb-2">System Integrity Secured</p>
        <p className="text-xs text-zinc-600 font-mono italic">Protocol Version 2.6.4 • Verified Database</p>
      </div>
    </div>
  );
}
