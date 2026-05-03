import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Database, 
  Lock, 
  AlertCircle, 
  Eye, 
  Server, 
  MessageSquare,
  Globe,
  ArrowUpRight
} from 'lucide-react';

export default function TrustDashboard() {
  const sections = [
    {
      id: 'sources',
      title: 'Data Integrity',
      icon: <Database className="w-6 h-6 text-blue-400" />,
      description: 'Our system relies strictly on verified public datasets to ensure zero misinformation.',
      items: [
        { label: 'Primary Source', value: 'Election Commission of India (ECI)', link: 'https://eci.gov.in' },
        { label: 'Fact-Check Bureau', value: 'PIB Fact Check', link: 'https://pib.gov.in' },
        { label: 'Legislative Data', value: 'Government Open Data Portal', link: 'https://data.gov.in' }
      ]
    },
    {
      id: 'privacy',
      title: 'Privacy Protocol',
      icon: <Lock className="w-6 h-6 text-emerald-400" />,
      description: 'Your data is handled with end-to-end encryption and strict access controls.',
      items: [
        { label: 'Storage', value: 'AES-256 Encrypted Firestore' },
        { label: 'History', value: 'Chat sessions are isolated and private' },
        { label: 'Identity', value: 'Anonymous bio-tokens for voting simulator' }
      ]
    },
    {
      id: 'ai-limits',
      title: 'AI Boundaries',
      icon: <AlertCircle className="w-6 h-6 text-amber-400" />,
      description: 'Understanding the role of Gemini AI in your election experience.',
      items: [
        { label: 'Can Do', value: 'Analyze legal jargon, verify claims, guide registration' },
        { label: 'Cannot Do', value: 'Change your vote, predict winners, access personal bank data' },
        { label: 'Advisory', value: 'AI outputs are educational; refer to official ECI manuals' }
      ]
    }
  ];

  return (
    <div className="p-8 bg-black min-h-full">
      <div className="max-w-5xl mx-auto py-12 space-y-16">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/5 rounded-2xl border border-zinc-800 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-display font-medium text-white tracking-tight">Trust & Transparency</h1>
          </div>
          <p className="text-zinc-500 font-sans max-w-2xl leading-relaxed text-lg">
            A real-time disclosure of our data processing logic, security architectures, and AI guidance protocols. We believe documentation is the foundation of digital democracy.
          </p>
        </header>

        <div className="grid gap-8">
          {sections.map((section) => (
            <motion.div 
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-10 rounded-[3rem] bg-zinc-900/30 border border-zinc-800 flex flex-col md:flex-row gap-12"
            >
              <div className="md:w-1/3 space-y-6">
                <div className="w-14 h-14 rounded-2xl bg-black border border-zinc-800 flex items-center justify-center">
                  {section.icon}
                </div>
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-2">{section.title}</h2>
                  <p className="text-zinc-500 text-sm leading-relaxed">{section.description}</p>
                </div>
              </div>

              <div className="flex-1 grid gap-4">
                {section.items.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="group p-6 bg-zinc-900/50 border border-transparent rounded-[2rem] hover:border-zinc-700 transition-all flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] mono-label text-zinc-600 uppercase tracking-widest">{item.label}</span>
                      <p className="text-white font-medium">{item.value}</p>
                    </div>
                    {(item as any).link && (
                      <a 
                        href={(item as any).link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-3 bg-zinc-800 rounded-xl text-zinc-500 hover:bg-white hover:text-black transition-all"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <section className="grid md:grid-cols-2 gap-8">
          <div className="p-8 rounded-[2.5rem] bg-blue-600/5 border border-blue-500/20 space-y-4">
            <div className="flex items-center gap-3 text-blue-400 mb-2">
              <Eye className="w-5 h-5" />
              <h4 className="font-display font-bold">What we see</h4>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              We process your zip code/region to show relevant local deadlines and polling booth info. This data is never sold or shared with any political campaign.
            </p>
          </div>
          <div className="p-8 rounded-[2.5rem] bg-emerald-600/5 border border-emerald-500/20 space-y-4">
            <div className="flex items-center gap-3 text-emerald-400 mb-2">
              <Server className="w-5 h-5" />
              <h4 className="font-display font-bold">Persistence Mode</h4>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Chat history is stored to help the AI remember your progress through the 6-step registration guide. You can delete individual sessions at any time.
            </p>
          </div>
        </section>

        <footer className="pt-20 pb-12 border-t border-zinc-900 text-center">
          <p className="text-[10px] text-zinc-700 font-mono tracking-widest uppercase mb-4">Protocol: Digital Integrity V5.2</p>
          <div className="flex items-center justify-center gap-6 text-zinc-500">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              <span className="text-[10px] font-mono">Edge Network Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span className="text-[10px] font-mono">Feedback System Active</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
