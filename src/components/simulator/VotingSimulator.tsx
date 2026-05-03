import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  CheckCircle2, 
  RotateCcw, 
  Fingerprint, 
  ShieldCheck, 
  Info, 
  AlertCircle,
  Sun,
  Zap,
  Leaf,
  Moon,
  Ban,
  CircleDot,
  IdCard,
  Search,
  PenTool,
  Vote,
  Printer,
  Archive,
  ArrowRight
} from 'lucide-react';

interface Candidate {
  id: number;
  name: string;
  party: string;
  symbol: React.ReactNode;
}

const CANDIDATES: Candidate[] = [
  { id: 1, name: 'Vikram Singh', party: 'Solar Alliance', symbol: <Sun className="w-6 h-6 text-amber-500" /> },
  { id: 2, name: 'Ananya Rao', party: 'Edison Party', symbol: <Zap className="w-6 h-6 text-blue-500" /> },
  { id: 3, name: 'Zoya Khan', party: 'Green Frontier', symbol: <Leaf className="w-6 h-6 text-emerald-500" /> },
  { id: 4, name: 'Marcus Chen', party: 'Lunar Unity', symbol: <Moon className="w-6 h-6 text-slate-400" /> },
  { id: 5, name: 'NOTA', party: 'None of the Above', symbol: <Ban className="w-6 h-6 text-zinc-500" /> },
];

type Step = 
  | 'intro'
  | 'identity'
  | 'ink'
  | 'method'
  | 'voting_evm' 
  | 'confirm_evm'
  | 'vvpat'
  | 'voting_paper'
  | 'confirm_paper'
  | 'submit_paper'
  | 'success';

type VotingMethod = 'evm' | 'paper' | null;

export default function VotingSimulator() {
  const { language } = useLanguage(); 
  // Custom translation helper since keys might not exist in context
  const t = (key: string) => {
    const dict: Record<string, any> = {
      en: {
        title: "How to Vote Simulator",
        desc: "An interactive step-by-step module simulating the entire voting process at a polling booth.",
        start: "Start Simulation",
        id_title: "Step 1: Identity Verification",
        id_desc: "Present your Voter ID or any approved photo ID to the first polling officer. They will verify your identity against the electoral roll.",
        show_id: "Show ID Card",
        verifying: "Verifying...",
        ink_title: "Step 2: Ink & Signature",
        ink_desc: "The second polling officer marks your left index finger with an indelible ink and asks you to sign register 17A.",
        sign: "Provide Signature & Get Inked",
        method_title: "Choose Voting Method",
        method_desc: "Depending on your region, you will vote using either an Electronic Voting Machine (EVM) or a Paper Ballot.",
        evm_method: "Simulate EVM",
        paper_method: "Simulate Paper Ballot",
        voting_evm_title: "Step 3: EVM Voting",
        voting_evm_desc: "Press the blue button next to the candidate of your choice.",
        voting_paper_title: "Step 3: Paper Ballot",
        voting_paper_desc: "Stamp on the candidate of your choice.",
        review_choice: "Review Your Choice",
        finalize_evm: "Press & Cast Vote",
        finalize_paper: "Stamp Ballot",
        vvpat_title: "Step 4: VVPAT Verification",
        vvpat_desc: "Look into the glass window. A slip with your chosen candidate's serial number, name, and symbol will be visible for 7 seconds before it drops into the sealed box.",
        proceed: "Proceed",
        submit_paper_title: "Step 4: Submit Ballot",
        submit_paper_desc: "Fold your marked ballot paper horizontally, then vertically, and drop it into the secure ballot box.",
        drop_ballot: "Drop Ballot in Box",
        success_title: "Vote Cast Successfully",
        success_desc: "You have completed the entire voting process. Remember, every vote shapes the future.",
        reset: "Restart Simulation",
      },
      hi: {
        title: "मतदान कैसे करें - सिम्युलेटर",
        desc: "मतदान केंद्र पर पूरी मतदान प्रक्रिया का अनुकरण करने वाला एक इंटरैक्टिव मॉड्यूल।",
        start: "सिमुलेशन शुरू करें",
        id_title: "चरण 1: पहचान सत्यापन",
        id_desc: "पहले मतदान अधिकारी को अपना वोटर आईडी या कोई स्वीकृत फोटो आईडी दिखाएं। वे मतदाता सूची से आपकी पहचान सत्यापित करेंगे।",
        show_id: "आईडी कार्ड दिखाएं",
        verifying: "सत्यापन हो रहा है...",
        ink_title: "चरण 2: स्याही और हस्ताक्षर",
        ink_desc: "दूसरा मतदान अधिकारी आपकी बाईं तर्जनी पर अमिट स्याही लगाता है और रजिस्टर 17A पर आपके हस्ताक्षर लेता है।",
        sign: "हस्ताक्षर करें और स्याही लगाएं",
        method_title: "मतदान विधि चुनें",
        method_desc: "अपने क्षेत्र के आधार पर, आप इलेक्ट्रॉनिक वोटिंग मशीन (EVM) या पेपर बैलेट का उपयोग करके मतदान करेंगे।",
        evm_method: "EVM अनुकरण करें",
        paper_method: "पेपर बैलेट अनुकरण करें",
        voting_evm_title: "चरण 3: EVM मतदान",
        voting_evm_desc: "अपनी पसंद के उम्मीदवार के बगल में नीला बटन दबाएं।",
        voting_paper_title: "चरण 3: पेपर बैलेट",
        voting_paper_desc: "अपनी पसंद के उम्मीदवार पर मुहर लगाएं।",
        review_choice: "अपनी पसंद की समीक्षा करें",
        finalize_evm: "दबाएं और वोट डालें",
        finalize_paper: "बैलेट पर मुहर लगाएं",
        vvpat_title: "चरण 4: VVPAT सत्यापन",
        vvpat_desc: "कांच की खिड़की में देखें। सीलबंद बॉक्स में गिरने से पहले 7 सेकंड के लिए आपकी पसंद की पर्ची दिखाई देगी।",
        proceed: "आगे बढ़ें",
        submit_paper_title: "चरण 4: बैलेट जमा करें",
        submit_paper_desc: "अपने चिह्नित बैलेट पेपर को क्षैतिज रूप से, फिर लंबवत रूप से मोड़ें, और इसे सुरक्षित बैलेट बॉक्स में डाल दें।",
        drop_ballot: "बॉक्स में बैलेट डालें",
        success_title: "वोट सफलतापूर्वक डाला गया",
        success_desc: "आपने मतदान प्रक्रिया पूरी कर ली है। याद रखें, हर वोट भविष्य को आकार देता है।",
        reset: "सिमुलेशन पुनः आरंभ करें",
      }
    };
    return dict[language as string]?.[key] || dict['en'][key];
  };

  const [step, setStep] = useState<Step>('intro');
  const [method, setMethod] = useState<VotingMethod>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Auto-transition for VVPAT
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'vvpat') {
      timer = setTimeout(() => {
        setStep('success');
      }, 7000); // VVPAT slip visible for 7 seconds
    }
    return () => clearTimeout(timer);
  }, [step]);

  const selectedCandidate = CANDIDATES.find(c => c.id === selectedId);

  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 1.5);
    } catch (e) {
      console.error('Audio feedback failed', e);
    }
  };

  const stampSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.error('Stamp audio failed', e);
    }
  }

  const handleNext = async (nextStep: Step, processTime = 0) => {
    if (processTime > 0) {
      setIsProcessing(true);
      await new Promise(r => setTimeout(r, processTime));
      setIsProcessing(false);
    }
    setStep(nextStep);
  };

  const handleVoteAction = (id: number) => {
    setSelectedId(id);
    if (method === 'evm') {
      setStep('confirm_evm');
    } else {
      setStep('confirm_paper');
    }
    window.navigator.vibrate?.(50);
  };

  const confirmEvmVote = async () => {
    setIsProcessing(true);
    playBeep();
    window.navigator.vibrate?.(200);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setStep('vvpat');
    setIsProcessing(false);
  };

  const confirmPaperVote = async () => {
    setIsProcessing(true);
    stampSound();
    window.navigator.vibrate?.(100);
    await new Promise(resolve => setTimeout(resolve, 800));
    setStep('submit_paper');
    setIsProcessing(false);
  };

  const reset = () => {
    setStep('intro');
    setMethod(null);
    setSelectedId(null);
    setIsProcessing(false);
  };

  const StepIndicator = ({ currentNum }: { currentNum: number }) => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {[1, 2, 3, 4].map(n => (
        <div key={n} className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-colors ${
            currentNum === n ? 'bg-white text-black' : 
            currentNum > n ? 'bg-zinc-800 text-white' : 'bg-zinc-900 border border-zinc-800 text-zinc-600'
          }`}>
            {currentNum > n ? <CheckCircle2 className="w-4 h-4" /> : n}
          </div>
          {n < 4 && (
            <div className={`w-8 h-[2px] rounded-full transition-colors ${
              currentNum > n ? 'bg-zinc-700' : 'bg-zinc-900'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="p-8 bg-black min-h-full flex items-center justify-center pb-24 lg:pb-8">
      <div className="max-w-3xl w-full">
        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="text-center space-y-8"
            >
              <div className="w-24 h-24 bg-white/5 rounded-[2.5rem] flex items-center justify-center mx-auto border border-zinc-800">
                <ShieldCheck className="w-10 h-10 text-white" />
              </div>
              <div className="space-y-4">
                <h1 className="text-4xl font-display font-medium text-white">{t('title')}</h1>
                <p className="text-zinc-500 font-sans max-w-md mx-auto leading-relaxed">
                  {t('desc')}
                </p>
              </div>
              <button 
                onClick={() => setStep('identity')}
                className="px-12 py-5 bg-white text-black rounded-full font-mono text-xs uppercase tracking-widest hover:invert transition-all"
              >
                {t('start')}
              </button>
            </motion.div>
          )}

          {step === 'identity' && (
            <motion.div
              key="identity"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 max-w-xl mx-auto"
            >
              <StepIndicator currentNum={1} />
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-display font-medium text-white">{t('id_title')}</h2>
                <p className="text-zinc-400">{t('id_desc')}</p>
              </div>
              <div className="p-12 border border-dashed border-zinc-700 rounded-3xl flex flex-col items-center justify-center gap-6 bg-zinc-900/20">
                {isProcessing ? (
                  <Search className="w-16 h-16 text-white animate-pulse" />
                ) : (
                  <IdCard className="w-16 h-16 text-zinc-600" />
                )}
                <button 
                  onClick={() => handleNext('ink', 1500)}
                  disabled={isProcessing}
                  className="px-8 py-4 bg-zinc-800 text-white rounded-full font-mono text-xs hover:bg-zinc-700 transition"
                >
                  {isProcessing ? t('verifying') : t('show_id')}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'ink' && (
            <motion.div
              key="ink"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 max-w-xl mx-auto"
            >
              <StepIndicator currentNum={2} />
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-display font-medium text-white">{t('ink_title')}</h2>
                <p className="text-zinc-400">{t('ink_desc')}</p>
              </div>
              <div className="p-12 border border-zinc-800 rounded-3xl flex flex-col items-center justify-center gap-6 bg-zinc-900/50">
                {isProcessing ? (
                  <div className="w-16 h-16 rounded-full bg-purple-900 border-4 border-purple-500 animate-pulse" />
                ) : (
                  <PenTool className="w-16 h-16 text-zinc-500" />
                )}
                <button 
                  onClick={() => handleNext('method', 1500)}
                  disabled={isProcessing}
                  className="px-8 py-4 bg-white text-black rounded-full font-mono text-xs font-bold hover:bg-zinc-200 transition"
                >
                  {isProcessing ? 'Processing...' : t('sign')}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'method' && (
            <motion.div
              key="method"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-10 max-w-2xl mx-auto"
            >
              <StepIndicator currentNum={3} />
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-display font-medium text-white">{t('method_title')}</h2>
                <p className="text-zinc-400">{t('method_desc')}</p>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <button
                  onClick={() => { setMethod('evm'); setStep('voting_evm'); }}
                  className="p-8 border border-zinc-800 rounded-3xl bg-zinc-900/30 hover:bg-zinc-800 hover:border-zinc-500 transition-all flex flex-col items-center justify-center gap-4 group"
                >
                  <Vote className="w-12 h-12 text-zinc-500 group-hover:text-amber-500 transition-colors" />
                  <span className="font-display font-bold text-lg">{t('evm_method')}</span>
                </button>
                <button
                  onClick={() => { setMethod('paper'); setStep('voting_paper'); }}
                  className="p-8 border border-zinc-800 rounded-3xl bg-zinc-900/30 hover:bg-zinc-800 hover:border-zinc-500 transition-all flex flex-col items-center justify-center gap-4 group"
                >
                  <Archive className="w-12 h-12 text-zinc-500 group-hover:text-blue-500 transition-colors" />
                  <span className="font-display font-bold text-lg">{t('paper_method')}</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* EVM FLOW */}
          {(step === 'voting_evm' || step === 'confirm_evm' || step === 'vvpat') && (
            <motion.div
              key="evm_flow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-8"
            >
              <StepIndicator currentNum={step === 'vvpat' ? 4 : 3} />
              
              {step === 'voting_evm' && (
                <>
                  <div className="text-center space-y-2 mb-6">
                    <h2 className="text-2xl font-display font-medium text-white">{t('voting_evm_title')}</h2>
                    <p className="text-zinc-400 text-sm">{t('voting_evm_desc')}</p>
                  </div>
                  <div className="grid gap-4 bg-zinc-900/20 p-6 rounded-[2rem] border border-zinc-900">
                    {CANDIDATES.map((c) => (
                      <div
                        key={c.id}
                        className="w-full flex items-center justify-between p-4 bg-black border border-zinc-800 rounded-2xl"
                      >
                        <div className="flex items-center gap-6">
                          <div className="w-10 h-10 border border-zinc-800 rounded flex items-center justify-center text-white font-mono text-sm">
                            {c.id}
                          </div>
                          <div className="text-left w-32 md:w-auto">
                            <div className="text-white font-display font-bold">{c.name}</div>
                            <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest">{c.party}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="p-2 bg-zinc-900 rounded-xl">
                            {c.symbol}
                          </div>
                          <button 
                            onClick={() => handleVoteAction(c.id)}
                            className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 border-2 border-blue-900 shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] active:scale-95 transition-all text-white flex items-center justify-center"
                          >
                            <CircleDot className="w-5 h-5 opacity-50" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {step === 'confirm_evm' && (
                <div className="text-center space-y-8">
                  <h2 className="text-3xl font-display font-medium text-white">{t('review_choice')}</h2>
                  <div className="p-10 bg-zinc-900 border border-zinc-800 rounded-[2rem] inline-block">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-black">
                      {selectedCandidate?.symbol}
                    </div>
                    <h3 className="text-xl text-white font-bold">{selectedCandidate?.name}</h3>
                    <p className="text-zinc-500 font-mono text-sm">{selectedCandidate?.party}</p>
                  </div>
                  <div className="flex flex-col gap-4 max-w-sm mx-auto">
                    <button 
                      onClick={confirmEvmVote}
                      disabled={isProcessing}
                      className="py-5 bg-blue-600 text-white rounded-full font-mono text-xs uppercase hover:bg-blue-500 transition disabled:opacity-50"
                    >
                      {t('finalize_evm')}
                    </button>
                    <button 
                      onClick={() => setStep('voting_evm')}
                      disabled={isProcessing}
                      className="py-3 text-zinc-500 hover:text-white font-mono text-xs transition"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}

              {step === 'vvpat' && (
                <div className="text-center space-y-8">
                  <h2 className="text-3xl font-display font-medium text-white">{t('vvpat_title')}</h2>
                  <p className="text-zinc-400 max-w-md mx-auto">{t('vvpat_desc')}</p>
                  
                  <div className="relative w-64 h-80 mx-auto bg-black border-8 border-zinc-800 rounded-3xl overflow-hidden shadow-[inset_0_0_50px_rgba(255,255,255,0.05)]">
                    {/* Glass glare effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none z-10" />
                    
                    <motion.div 
                      key="slip"
                      initial={{ y: -200 }}
                      animate={{ y: 20 }}
                      exit={{ y: 300, opacity: 0 }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="absolute left-1/2 -translate-x-1/2 w-48 bg-[#f5ebd8] shadow-sm flex flex-col items-center p-4"
                    >
                      <span className="font-mono text-xs text-black border-b border-black w-full text-center pb-2 mb-2">SL. NO: {selectedCandidate?.id}</span>
                      <h4 className="text-black font-display font-bold text-lg text-center leading-tight mb-2 uppercase">{selectedCandidate?.name}</h4>
                      <div className="p-2 border-2 border-black rounded w-16 h-16 flex items-center justify-center text-black">
                        {selectedCandidate?.symbol}
                      </div>
                    </motion.div>
                  </div>
                  <p className="text-amber-500 text-xs font-mono animate-pulse">Slip will auto-drop shortly...</p>
                </div>
              )}
            </motion.div>
          )}

          {/* PAPER BALLOT FLOW */}
          {(step === 'voting_paper' || step === 'confirm_paper' || step === 'submit_paper') && (
            <motion.div
              key="paper_flow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-8"
            >
              <StepIndicator currentNum={step === 'submit_paper' ? 4 : 3} />

              {step === 'voting_paper' && (
                <>
                  <div className="text-center space-y-2 mb-6">
                    <h2 className="text-2xl font-display font-medium text-white">{t('voting_paper_title')}</h2>
                    <p className="text-zinc-400 text-sm">{t('voting_paper_desc')}</p>
                  </div>
                  <div className="max-w-md mx-auto bg-[#f8f0dc] p-6 border-x-4 border-b-4 border-[#e2d5bd] shadow-md relative">
                    <div className="absolute top-0 left-0 w-full h-8 bg-[#e2d5bd] border-b border-[#c8b79d] flex items-center px-4">
                      <span className="font-mono text-[10px] text-zinc-600 block uppercase">Official Ballot Paper</span>
                    </div>
                    <div className="mt-8 grid border border-[#d2c4aa]">
                      {CANDIDATES.map((c) => (
                        <div key={c.id} className="flex items-center border-b border-[#d2c4aa] last:border-0 hover:bg-[#eadecc] transition-colors cursor-pointer group" onClick={() => handleVoteAction(c.id)}>
                          <div className="w-10 border-r border-[#d2c4aa] p-2 text-center text-black font-mono font-bold">
                            {c.id}
                          </div>
                          <div className="flex-1 p-2 text-black border-r border-[#d2c4aa]">
                            <div className="font-display font-bold uppercase">{c.name}</div>
                            <div className="text-[10px] text-zinc-600 uppercase">{c.party}</div>
                          </div>
                          <div className="w-16 flex justify-center items-center p-2 border-r border-[#d2c4aa] text-black">
                            {c.symbol}
                          </div>
                          <div className="w-16 flex justify-center items-center p-2 group-hover:bg-amber-950/10">
                            {/* Empty space for stamp */}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 'confirm_paper' && (
                <div className="text-center space-y-8">
                  <h2 className="text-3xl font-display font-medium text-white">{t('review_choice')}</h2>
                  <div className="bg-[#f8f0dc] inline-block p-4 border border-[#e2d5bd] relative max-w-sm w-full mx-auto shadow-md">
                    <div className="flex border border-[#d2c4aa]">
                      <div className="w-12 border-r border-[#d2c4aa] flex items-center justify-center font-mono font-bold text-black">{selectedCandidate?.id}</div>
                      <div className="flex-1 p-2 text-black border-r border-[#d2c4aa] text-left">
                        <div className="font-display font-bold uppercase text-sm">{selectedCandidate?.name}</div>
                      </div>
                      <div className="w-16 border-r border-[#d2c4aa] flex items-center justify-center text-black">
                        {selectedCandidate?.symbol}
                      </div>
                      <div className="w-16 flex items-center justify-center relative">
                        {/* Stamp simulation */}
                        <motion.div 
                          initial={{ scale: 2, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute w-8 h-8 rounded-full border-4 border-purple-800 flex items-center justify-center text-purple-800 rotate-12 opacity-80 mix-blend-multiply"
                        >
                          <span className="text-[8px] font-bold">VOTE</span>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 max-w-sm mx-auto pt-6">
                    <button 
                      onClick={confirmPaperVote}
                      disabled={isProcessing}
                      className="py-5 bg-white text-black rounded-full font-mono text-xs uppercase hover:bg-zinc-200 transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {t('finalize_paper')} <ArrowRight className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setStep('voting_paper')}
                      disabled={isProcessing}
                      className="py-3 text-zinc-500 hover:text-white font-mono text-xs transition"
                    >
                      Back / Cancel
                    </button>
                  </div>
                </div>
              )}

              {step === 'submit_paper' && (
                <div className="text-center space-y-8 max-w-md mx-auto">
                  <h2 className="text-3xl font-display font-medium text-white">{t('submit_paper_title')}</h2>
                  <p className="text-zinc-400">{t('submit_paper_desc')}</p>
                  <div className="p-12 relative flex items-center justify-center border-b-2 border-zinc-800">
                    <Archive className="w-32 h-32 text-zinc-600" />
                    <motion.div 
                      initial={{ y: -100, rotate: -5, opacity: 0 }}
                      animate={{ y: 20, rotate: 0, opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
                      className="absolute bg-[#e2d5bd] w-16 h-8 rounded shadow-lg"
                    />
                  </div>
                  <button 
                    onClick={() => handleNext('success')}
                    className="w-full py-5 bg-white text-black rounded-full font-mono text-xs uppercase hover:bg-zinc-200 transition"
                  >
                    {t('drop_ballot')}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-10"
            >
              <div className="relative">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 10, stiffness: 100 }}
                  className="w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(16,185,129,0.3)]"
                >
                  <CheckCircle2 className="w-16 h-16 text-white" />
                </motion.div>
                <motion.div 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="absolute inset-0 border-4 border-emerald-500/20 rounded-full animate-ping"
                />
              </div>

              <div className="space-y-4">
                <h2 className="text-4xl font-display font-bold text-white">{t('success_title')}</h2>
                <p className="text-zinc-500 font-sans max-w-sm mx-auto leading-relaxed">
                  {t('success_desc')}
                </p>
              </div>

              <div className="flex flex-col gap-4 pt-12 max-w-xs mx-auto">
                <button 
                  onClick={reset}
                  className="w-full py-5 bg-zinc-900 text-white rounded-full font-mono text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all border border-zinc-800"
                >
                  {t('reset')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

