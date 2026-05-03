import { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User as UserIcon, Bot, Loader2, Plus, Trash2, MessageSquare, Menu, X, ArrowUpRight, Sparkles, CheckCircle, AlertTriangle, Info, Mic, MicOff, Volume2, VolumeX, Languages } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getElectionAssistantResponse } from '../../services/gemini';
import { 
  getChatSessions, 
  createChatSession, 
  deleteChatSession, 
  getChatMessages, 
  saveChatMessage, 
  ChatSession, 
  ChatMessage,
  updateChatSessionTitle,
  getUserProfile,
  getElectionDates,
  UserProfile,
  ElectionDate,
  updateUserProfile
} from '../../services/election';
import { getNextAction, Recommendation } from '../../lib/recommendations';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ChatInterface({ user }: { user: User }) {
  const { t, language } = useLanguage();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [electionDates, setElectionDates] = useState<ElectionDate[]>([]);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [speechLang, setSpeechLang] = useState<'en-US' | 'hi-IN'>('en-US');
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => prev + ' ' + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = speechLang;
    }
  }, [speechLang]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error('Failed to start listening:', err);
      }
    }
  };

  const speak = (text: string) => {
    if (!isVoiceEnabled) return;
    
    // Clean markdown for better speech
    const cleanText = text.replace(/[#*`_~]/g, '');
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = speechLang;
    
    // Stop any current speech
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  // Fetch sessions and profile on load
  useEffect(() => {
    const fetchData = async () => {
      const [userSessions, userProfile, dates] = await Promise.all([
        getChatSessions(user.uid),
        getUserProfile(user.uid),
        getElectionDates()
      ]);
      
      setSessions(userSessions);
      setProfile(userProfile as UserProfile);
      setElectionDates(dates);
      
      if (userSessions.length > 0) {
        setCurrentSessionId(userSessions[0].id);
      }
    };
    fetchData();
  }, [user.uid]);

  // Update recommendation whenever profile or dates change
  useEffect(() => {
    if (profile && electionDates.length > 0) {
      setRecommendation(getNextAction(profile, electionDates));
    }
  }, [profile, electionDates]);


  // Fetch messages when currentSessionId changes
  useEffect(() => {
    if (currentSessionId) {
      const fetchMessages = async () => {
        const history = await getChatMessages(currentSessionId);
        setMessages(history);
      };
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [currentSessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleNewChat = async () => {
    const newSessionId = await createChatSession(user.uid, 'New Conversation');
    if (newSessionId) {
      const newSession: ChatSession = {
        id: newSessionId,
        userId: user.uid,
        title: 'New Conversation',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setSessions(prev => [newSession, ...prev]);
      setCurrentSessionId(newSessionId);
      setMessages([]);
    }
  };

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    await deleteChatSession(sessionId);
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (currentSessionId === sessionId) {
      const remaining = sessions.filter(s => s.id !== sessionId);
      setCurrentSessionId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isTyping) return;

    let sessionId = currentSessionId;
    const userMsg = inputText.trim();
    setInputText('');

    // If no session exists, create one
    if (!sessionId) {
      const newId = await createChatSession(user.uid, userMsg.substring(0, 30) + '...');
      if (newId) {
        sessionId = newId;
        setCurrentSessionId(newId);
        const newSession: ChatSession = {
          id: newId,
          userId: user.uid,
          title: userMsg.substring(0, 30) + '...',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        setSessions(prev => [newSession, ...prev]);
      } else {
        return;
      }
    }

    // Update title if it's still generic
    const currentSession = sessions.find(s => s.id === sessionId);
    if (currentSession && currentSession.title === 'New Conversation') {
      const newTitle = userMsg.substring(0, 30) + (userMsg.length > 30 ? '...' : '');
      await updateChatSessionTitle(sessionId, newTitle);
      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, title: newTitle } : s));
    }

    // Update local state immediately
    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      text: userMsg,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newUserMsg]);
    setIsTyping(true);

    // Save user message to Firebase
    await saveChatMessage(sessionId, userMsg, 'user');

    // Prepare history for Gemini
    const geminiHistory = messages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Get AI response
    const aiResponseText = await getElectionAssistantResponse(userMsg, geminiHistory, language);
    
    // Speak response if enabled
    if (aiResponseText) {
      speak(aiResponseText);
    }
    
    // Save AI response to Firebase
    await saveChatMessage(sessionId, aiResponseText || '', 'ai');

    const newAiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      text: aiResponseText || "I'm sorry, I couldn't generate a response.",
      sender: 'ai',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newAiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="flex h-full bg-black overflow-hidden relative">
      {/* Sidebar Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="absolute top-4 left-4 z-50 p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white hover:bg-zinc-800 transition-all shadow-2xl flex items-center justify-center"
        aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
      >
        {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Voice Controls */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
          <Languages className="w-4 h-4 text-zinc-500" />
          <span className="text-[10px] mono-label text-zinc-400 uppercase tracking-widest">{language === 'en' ? 'English' : 'हिंदी'}</span>
        </div>
        <button 
          onClick={() => {
            setIsVoiceEnabled(!isVoiceEnabled);
            if (isVoiceEnabled) window.speechSynthesis.cancel();
          }}
          className={`p-3 rounded-xl border transition-all ${
            isVoiceEnabled 
              ? 'bg-white border-white text-black' 
              : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-white'
          }`}
        >
          {isVoiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <motion.div 
        initial={false}
        animate={{ 
          width: isSidebarOpen ? '320px' : '0px',
          x: isSidebarOpen ? 0 : -320
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`bg-zinc-950 border-r border-zinc-900 flex flex-col shrink-0 overflow-hidden absolute lg:relative z-40 h-full`}
      >
        <div className="p-6 pt-20">
          <button 
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 p-4 bg-white text-black rounded-2xl font-mono text-xs uppercase tracking-widest hover:invert transition-all"
          >
            <Plus className="w-4 h-4" />
            New Session
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 space-y-2">
          {sessions.map((session) => (
            <div 
              key={session.id}
              onClick={() => setCurrentSessionId(session.id)}
              className={`group flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all border ${
                currentSessionId === session.id 
                  ? 'bg-zinc-900 border-zinc-800 text-white' 
                  : 'border-transparent text-zinc-500 hover:bg-zinc-900/50 hover:text-zinc-300'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate text-sm font-medium">
                {session.title}
              </span>
              <button 
                onClick={(e) => handleDeleteSession(e, session.id)}
                className="opacity-0 group-hover:opacity-100 p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-red-400 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-zinc-900">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-mono text-zinc-400">
              {user.displayName?.[0] || 'U'}
            </div>
            <span className="text-xs font-mono text-zinc-500 truncate">{user.email}</span>
          </div>
        </div>
      </motion.div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-black">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-8 py-12 space-y-10"
        >
          {/* Recommendation Card */}
          <AnimatePresence>
            {recommendation && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto w-full mb-12"
              >
                <div className={`relative overflow-hidden p-8 rounded-[2.5rem] border ${
                  recommendation.type === 'urgent' ? 'bg-red-500/5 border-red-500/20' :
                  recommendation.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/20' :
                  'bg-white/5 border-zinc-800'
                }`}>
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                    <Sparkles className="w-24 h-24 text-white" />
                  </div>

                  <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-start gap-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                        recommendation.type === 'urgent' ? 'bg-red-500 text-white' :
                        recommendation.type === 'success' ? 'bg-emerald-500 text-white' :
                        'bg-white text-black'
                      }`}>
                        {recommendation.type === 'urgent' ? <AlertTriangle className="w-6 h-6" /> :
                         recommendation.type === 'success' ? <CheckCircle className="w-6 h-6" /> :
                         <Info className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="text-xl font-display font-bold text-white leading-tight">
                            {recommendation.title}
                          </h4>
                          {recommendation.deadline && (
                            <span className={`text-[10px] mono-label px-2 py-0.5 rounded-full ${
                              recommendation.type === 'urgent' ? 'bg-red-500/20 text-red-400' : 'bg-zinc-800 text-zinc-400'
                            }`}>
                              {recommendation.deadline}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-zinc-500 font-medium leading-relaxed max-w-xl">
                          {recommendation.description}
                        </p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={async () => {
                        if (recommendation.id === 'register' && profile) {
                          const newProfile = { ...profile, isRegistered: true };
                          setProfile(newProfile);
                          await updateUserProfile(user.uid, { isRegistered: true });
                        } else if (recommendation.id === 'voter-id' && profile) {
                          const newProfile = { ...profile, hasVoterId: true };
                          setProfile(newProfile);
                          await updateUserProfile(user.uid, { hasVoterId: true });
                        }
                        // Add more actions as needed
                      }}
                      className="px-8 py-4 bg-white text-black rounded-full mono-label !text-black !text-[11px] hover:invert transition-all flex items-center gap-2 group whitespace-nowrap"
                    >
                      {recommendation.actionLabel}
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {messages.length === 0 && !isTyping ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 max-w-md mx-auto">
              <Bot className="w-12 h-12 text-zinc-800 mb-6" />
              <h2 className="text-2xl font-display font-medium text-white mb-3">System Online</h2>
              <p className="text-zinc-500 text-sm font-sans leading-relaxed">
                Awaiting directives. Ask about election protocols, registration updates, or legislative landmarks.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-6 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${msg.sender === 'user' ? 'bg-white text-black' : 'bg-zinc-800 border border-zinc-700 text-white'}`}>
                      {msg.sender === 'user' ? (
                        <UserIcon className="w-5 h-5" />
                      ) : (
                        <Bot className="w-5 h-5" />
                      )}
                    </div>
                    <div className={`px-8 py-5 rounded-[2rem] shadow-2xl font-sans text-sm md:text-base ${
                      msg.sender === 'user' 
                        ? 'bg-white text-black rounded-tr-none' 
                        : 'bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-tl-none'
                    }`}>
                      <div className="prose prose-sm max-w-none text-inherit leading-relaxed">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start px-20"
                >
                  <div className="flex gap-2">
                    <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        <div className="p-8 bg-black border-t border-zinc-900">
          <div className="relative flex items-center max-w-4xl mx-auto w-full gap-4">
            <div className="relative flex-1">
              <input
                id="chat-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t('chat_placeholder')}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full px-8 py-6 text-sm font-mono focus:ring-1 focus:ring-white transition-all outline-none pr-32 text-white placeholder:text-zinc-700"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button
                  onClick={toggleListening}
                  className={`p-2.5 rounded-xl transition-all ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'text-zinc-500 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <button
                  id="chat-send-button"
                  onClick={handleSend}
                  disabled={!inputText.trim() || isTyping}
                  className={`px-6 py-3 rounded-full flex items-center justify-center transition-all mono-label !text-[11px] ${
                    !inputText.trim() || isTyping 
                      ? 'text-zinc-800' 
                      : 'bg-white text-black hover:invert active:scale-95'
                  }`}
                >
                  {t('chat_execute')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
