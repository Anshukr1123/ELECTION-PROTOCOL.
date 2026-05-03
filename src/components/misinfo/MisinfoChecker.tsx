import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShieldAlert, CheckCircle2, AlertTriangle, HelpCircle, Loader2, Info, ArrowRight, ExternalLink } from 'lucide-react';
import { checkMisinformation, MisinfoVerdict } from '../../services/gemini';
import { useLanguage } from '../../contexts/LanguageContext';

export default function MisinfoChecker() {
  const { t, language } = useLanguage();
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<MisinfoVerdict | null>(null);

  const handleCheck = async () => {
    if (!input.trim() || isAnalyzing) return;
    
    setIsAnalyzing(true);
    setResult(null);
    try {
      const verdict = await checkMisinformation(input, language);
      setResult(verdict);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getVerdictStyles = (verdict: string) => {
    switch (verdict) {
      case 'True': return { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: <CheckCircle2 className="w-5 h-5" />, label: 'Verified Authentic' };
      case 'Misleading': return { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: <AlertTriangle className="w-5 h-5" />, label: 'Deceptive Content' };
      case 'False': return { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', icon: <ShieldAlert className="w-5 h-5" />, label: 'Confirmed Falsehood' };
      default: return { bg: 'bg-zinc-800/50', border: 'border-zinc-700', text: 'text-zinc-400', icon: <HelpCircle className="w-5 h-5" />, label: 'Verification Inconclusive' };
    }
  };

  return (
    <div className="p-8 bg-black min-h-full">
      <div className="max-w-4xl mx-auto space-y-12 pt-12">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-black" />
            </div>
            <h1 className="text-4xl font-display font-medium text-white tracking-tight">{t('fact_title')}</h1>
          </div>
          <p className="text-zinc-500 font-sans max-w-xl leading-relaxed">
            {t('fact_desc')}
          </p>
        </header>

        <section className="relative">
          <div className="relative group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('fact_placeholder')}
              className="w-full h-48 bg-zinc-900/50 border border-zinc-800 rounded-[2.5rem] p-8 text-white font-sans text-lg focus:ring-1 focus:ring-white transition-all outline-none resize-none placeholder:text-zinc-700 group-hover:border-zinc-700"
            />
            <button
              onClick={handleCheck}
              disabled={!input.trim() || isAnalyzing}
              className={`absolute bottom-6 right-6 px-8 py-4 rounded-full flex items-center gap-3 transition-all mono-label !text-[11px] ${
                !input.trim() || isAnalyzing 
                  ? 'bg-zinc-800 text-zinc-600' 
                  : 'bg-white text-black hover:invert active:scale-95'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {language === 'hi' ? 'विश्लेषण कर रहा है...' : 'Analyzing...'}
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  {t('fact_audit')}
                </>
              )}
            </button>
          </div>
        </section>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className={`p-10 rounded-[3rem] border ${getVerdictStyles(result.verdict).bg} ${getVerdictStyles(result.verdict).border}`}>
                <div className="flex flex-col md:flex-row gap-8">
                  <div className={`w-20 h-20 rounded-[2rem] bg-black/40 border ${getVerdictStyles(result.verdict).border} flex items-center justify-center shrink-0 ${getVerdictStyles(result.verdict).text}`}>
                    {getVerdictStyles(result.verdict).icon}
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-4">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] mono-label tracking-widest ${getVerdictStyles(result.verdict).bg} ${getVerdictStyles(result.verdict).text}`}>
                        VERDICT: {result.verdict.toUpperCase()}
                      </span>
                      <h2 className={`text-2xl font-display font-medium text-white`}>
                        {getVerdictStyles(result.verdict).label}
                      </h2>
                    </div>
                    <p className="text-zinc-400 font-sans leading-relaxed text-lg">
                      {result.explanation}
                    </p>
                  </div>
                </div>
              </div>

              {result.sources.length > 0 && (
                <div className="space-y-6 px-4">
                  <h3 className="mono-label !text-zinc-600 tracking-[0.2em]">Verified References</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.sources.map((source, idx) => (
                      <div key={idx} className="p-6 bg-zinc-900/30 border border-zinc-800 rounded-3xl flex items-center justify-between group hover:border-zinc-500 transition-all cursor-default">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                            <Info className="w-4 h-4" />
                          </div>
                          <span className="text-zinc-400 font-mono text-xs">{source}</span>
                        </div>
                        <ExternalLink className="w-4 h-4 text-zinc-700 group-hover:text-white transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <footer className="p-8 rounded-[2rem] bg-zinc-900/20 border border-zinc-900/50 flex items-center gap-6">
                <AlertTriangle className="w-6 h-6 text-zinc-700 shrink-0" />
                <p className="text-[10px] text-zinc-600 font-mono italic tracking-tight leading-relaxed">
                  DISCLAIMER: This analysis is generated by AI models trained on public data. While high-precision, it should be used as a guide. Always cross-check with official sources like the Election Commission.
                </p>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>

        {!result && !isAnalyzing && (
          <div className="grid md:grid-cols-3 gap-6 opacity-40">
            {['Official Deadlines', 'Electronic Voting Rules', 'Voter Eligibility'].map((topic, idx) => (
              <div key={idx} className="p-6 rounded-3xl border border-dashed border-zinc-800 flex flex-col gap-3">
                <span className="text-[10px] font-mono text-zinc-700 uppercase">Test Payload 0{idx+1}</span>
                <span className="text-zinc-400 text-sm font-medium">{topic} analysis template</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
