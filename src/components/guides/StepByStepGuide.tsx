import { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserCheck, 
  FileText, 
  MapPin, 
  Vote, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft,
  Search,
  Fingerprint,
  Info,
  Loader2
} from 'lucide-react';

const PollingBoothLocator = lazy(() => import('../locator/PollingBoothLocator'));

interface GuideStep {
  id: number;
  title: string;
  description: string;
  longDescription: string;
  icon: React.ReactNode;
  color: string;
}

export default function StepByStepGuide() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: GuideStep[] = [
    {
      id: 1,
      title: "Check Eligibility",
      description: "Ensure you are eligible to vote.",
      longDescription: "To vote, you must be a citizen of the country, at least 18 years of age on or before the registration deadline, and a resident of the constituency where you want to register. Make sure you don't have any legal disqualifications.",
      icon: <UserCheck className="w-6 h-6" />,
      color: "bg-zinc-800 text-white"
    },
    {
      id: 2,
      title: "Voter Registration",
      description: "Apply for your Voter ID card.",
      longDescription: "Fill out the registration form (online or offline). You'll need proof of age (like a birth certificate or passport) and proof of residence (like a utility bill or bank statement). Once submitted, an officer will verify your details.",
      icon: <FileText className="w-6 h-6" />,
      color: "bg-zinc-800 text-white"
    },
    {
      id: 3,
      title: "Verify Your Name",
      description: "Check the official voter list.",
      longDescription: "Before election day, check the electoral rolls to ensure your name is correctly listed. You can do this on the official Election Commission portal using your Voter ID number or personal details.",
      icon: <Search className="w-6 h-6" />,
      color: "bg-zinc-800 text-white"
    },
    {
      id: 4,
      title: "Find Your Polling Station",
      description: "Know where to go on election day.",
      longDescription: "Your polling station is usually a nearby school or government building. Use your Voter ID or the official app to find the exact location of your booth.",
      icon: <MapPin className="w-6 h-6" />,
      color: "bg-zinc-800 text-white"
    },
    {
      id: 5,
      title: "Voting Day Protocol",
      description: "What happens at the booth.",
      longDescription: "At the booth, officers will verify your ID, apply indelible ink to your finger, and record your details. You'll then go to the voting compartment to cast your vote secretly using an EVM or ballot paper.",
      icon: <Fingerprint className="w-6 h-6" />,
      color: "bg-zinc-800 text-white"
    },
    {
      id: 6,
      title: "Cast Your Vote",
      description: "Finalize your decision.",
      longDescription: "Press the button next to your chosen candidate's name or symbol on the EVM. Wait for the beep and check the VVPAT slip if available. Your vote is now successfully cast!",
      icon: <Vote className="w-6 h-6" />,
      color: "bg-white text-black"
    }
  ];

  const next = () => currentStep < steps.length - 1 && setCurrentStep(curr => curr + 1);
  const prev = () => currentStep > 0 && setCurrentStep(curr => curr - 1);

  return (
    <div className="p-10 bg-black min-h-full flex flex-col">
      <div className="mb-20">
        <h3 className="mono-label mb-3">System Directives</h3>
        <h2 className="text-5xl md:text-7xl font-display font-medium text-white leading-[0.85] tracking-tighter">Voting <br/><span className="text-zinc-500">Operation</span></h2>
        <p className="text-zinc-500 mt-6 max-w-sm font-sans font-medium tracking-tight">Complete these 6 simple steps to become a verified voter.</p>
      </div>

      <div className="flex-1 relative flex flex-col max-w-4xl">
        {/* Progress Dots */}
        <div className="flex gap-3 mb-16">
          {steps.map((_, idx) => (
            <div 
              key={idx} 
              className={`flex-1 h-[2px] transition-all duration-700 ${idx <= currentStep ? 'bg-white' : 'bg-zinc-900'}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="flex-1"
          >
            <div className="bg-zinc-900 p-10 md:p-14 rounded-[3rem] border border-zinc-800 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 text-white opacity-[0.03]">
                {steps[currentStep].icon}
              </div>
              
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-12 font-mono text-xl border border-zinc-700 ${steps[currentStep].id === 6 ? 'bg-white text-black shadow-[0_0_50px_rgba(255,255,255,0.2)]' : 'bg-black text-white'}`}>
                {String(steps[currentStep].id).padStart(2, '0')}
              </div>

              <h3 className="text-4xl md:text-6xl font-display font-medium text-white mb-8 tracking-tighter leading-tight">{steps[currentStep].title}</h3>
              <p className="text-zinc-400 text-base md:text-xl leading-relaxed mb-12 font-sans font-medium">
                {steps[currentStep].longDescription}
              </p>

              {currentStep === 3 && (
                <div className="mb-12">
                  <Suspense fallback={
                    <div className="h-64 bg-black rounded-[3rem] flex items-center justify-center border border-zinc-800 flex-col gap-6">
                       <Loader2 className="w-8 h-8 animate-spin text-white opacity-20" />
                       <span className="mono-label animate-pulse">Initializing Locator...</span>
                    </div>
                  }>
                    <PollingBoothLocator />
                  </Suspense>
                </div>
              )}

              <div className="pt-12 border-t border-zinc-800 flex gap-6">
                <div className="shrink-0 w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                  <Info className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="mono-label mb-2 tracking-[0.2em]">Expert Advice</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed font-sans font-medium italic opacity-70">
                    {currentStep === 1 ? "Carry your Aadhaar Card or Passport to make registration faster." : 
                     currentStep === 4 ? "Avoid taking mobile phones inside the voting compartment to maintain secrecy." :
                     "Always double-check your local election commission rules for the most up-to-date info."}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-6 mt-12 pb-20">
          <button
            onClick={prev}
            disabled={currentStep === 0}
            className={`flex-1 flex items-center justify-center gap-3 p-6 rounded-full transition-all mono-label !text-[11px] ${
              currentStep === 0 ? 'text-zinc-900' : 'bg-zinc-900 text-white border border-zinc-800 hover:bg-zinc-800'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            onClick={next}
            className={`flex-[2] flex items-center justify-center gap-3 p-6 rounded-full transition-all mono-label !text-[11px] shadow-2xl ${
              currentStep === steps.length - 1 ? 'bg-white text-black shadow-[0_20px_50px_rgba(255,255,255,0.1)]' : 'bg-white text-black hover:invert'
            }`}
          >
            {currentStep === steps.length - 1 ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Complete Directive
              </>
            ) : (
              <>
                Continue Access
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
