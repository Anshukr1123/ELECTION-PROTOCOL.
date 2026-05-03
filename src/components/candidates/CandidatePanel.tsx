import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Filter, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle, 
  Scale, 
  GraduationCap, 
  Gavel, 
  Wallet,
  X,
  Plus
} from 'lucide-react';
import { getCandidates, CandidateInfo } from '../../services/election';

export default function CandidatePanel() {
  const [candidates, setCandidates] = useState<CandidateInfo[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<CandidateInfo[]>([]);
  const [selectedCandidates, setSelectedCandidates] = useState<CandidateInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [constituencyFilter, setConstituencyFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getCandidates();
      setCandidates(data);
      setFilteredCandidates(data);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    let result = candidates;
    if (searchQuery) {
      result = result.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.party.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (constituencyFilter !== 'All') {
      result = result.filter(c => c.constituency === constituencyFilter);
    }
    setFilteredCandidates(result);
  }, [searchQuery, constituencyFilter, candidates]);

  const constituencies = ['All', ...new Set(candidates.map(c => c.constituency))];

  const toggleSelection = (candidate: CandidateInfo) => {
    if (selectedCandidates.find(c => c.id === candidate.id)) {
      setSelectedCandidates(selectedCandidates.filter(c => c.id !== candidate.id));
    } else if (selectedCandidates.length < 3) {
      setSelectedCandidates([...selectedCandidates, candidate]);
    }
  };

  return (
    <div className="p-8 bg-black min-h-full">
      <div className="max-w-7xl mx-auto space-y-12 pt-12">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-black" />
            </div>
            <h1 className="text-4xl font-display font-medium text-white tracking-tight">Intelligence Panel</h1>
          </div>
          <p className="text-zinc-500 font-sans max-w-2xl leading-relaxed">
            Consolidated legal profiling of candidates based on public affidavits. Use the comparison engine to evaluate candidates side-by-side.
          </p>
        </header>

        {/* Comparison Section */}
        <AnimatePresence>
          {selectedCandidates.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-zinc-900/30 border border-zinc-800 rounded-[3rem] p-8 space-y-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="mono-label !text-white tracking-[0.2em]">Active Comparison ({selectedCandidates.length}/3)</h3>
                <button 
                  onClick={() => setSelectedCandidates([])}
                  className="text-[10px] mono-label text-zinc-500 hover:text-white transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="py-4 px-6 text-[10px] mono-label text-zinc-700 w-1/4">Criterion</th>
                      {selectedCandidates.map(c => (
                        <th key={c.id} className="py-4 px-6 w-1/4">
                          <div className="flex items-center gap-4">
                            <img src={c.imageUrl} className="w-10 h-10 rounded-xl object-cover border border-zinc-800" alt="" />
                            <div>
                              <div className="text-white text-sm font-bold truncate">{c.name}</div>
                              <div className="text-zinc-500 text-[10px] mono-label">{c.party}</div>
                            </div>
                            <button onClick={() => toggleSelection(c)} className="ml-auto p-1.5 hover:bg-white hover:text-black rounded-lg transition-all">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900">
                    <CompareRow label="Constituency" icon={<Filter className="w-4 h-4" />} candidates={selectedCandidates} field="constituency" />
                    <CompareRow label="Education" icon={<GraduationCap className="w-4 h-4" />} candidates={selectedCandidates} field="education" />
                    <CompareRow 
                      label="Cases" 
                      icon={<Gavel className="w-4 h-4" />} 
                      candidates={selectedCandidates} 
                      renderer={(c) => (
                        <div className={`p-2 rounded-lg text-xs font-mono inline-block ${c.criminalCases > 0 ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                          {c.criminalCases} {c.criminalCases === 1 ? 'Case' : 'Cases'} Found
                        </div>
                      )}
                    />
                    <CompareRow label="Assets" icon={<Wallet className="w-4 h-4" />} candidates={selectedCandidates} field="assets" />
                  </tbody>
                </table>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Search & Filter */}
        <section className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Query candidate or party..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 shadow-inner rounded-full py-5 pl-14 pr-8 text-white focus:outline-none focus:ring-1 focus:ring-zinc-700 transition-all border border-zinc-900"
            />
          </div>
          <div className="flex items-center gap-6 bg-zinc-900 px-8 py-2 rounded-full border border-zinc-900">
            <Filter className="w-4 h-4 text-zinc-600" />
            <select 
              value={constituencyFilter}
              onChange={(e) => setConstituencyFilter(e.target.value)}
              className="bg-transparent text-zinc-400 font-mono text-xs uppercase tracking-widest outline-none cursor-pointer hover:text-white transition-colors"
            >
              {constituencies.map(c => (
                <option key={c} value={c} className="bg-zinc-900 text-white">{c}</option>
              ))}
            </select>
          </div>
        </section>

        {/* Candidate Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCandidates.map(c => (
            <CandidateCard 
              key={c.id} 
              candidate={c} 
              onSelect={() => toggleSelection(c)}
              isSelected={!!selectedCandidates.find(sc => sc.id === c.id)}
            />
          ))}
        </section>

        <footer className="pt-20 pb-12 border-t border-zinc-900 text-center">
          <p className="text-[10px] text-zinc-700 font-mono tracking-widest uppercase mb-4">Integrity Protocol 2026</p>
          <p className="text-xs text-zinc-500 font-sans italic max-w-xl mx-auto">
            This platform does not endorse any candidate. All data is normalized from public affidavits filed during nomination. Discrepancies may be reported to the Election Commission.
          </p>
        </footer>
      </div>
    </div>
  );
}

function CompareRow({ label, icon, candidates, field, renderer }: { 
  label: string; 
  icon: React.ReactNode; 
  candidates: CandidateInfo[]; 
  field?: keyof CandidateInfo;
  renderer?: (c: CandidateInfo) => React.ReactNode;
}) {
  return (
    <tr className="hover:bg-zinc-900/20 transition-colors">
      <td className="py-6 px-6">
        <div className="flex items-center gap-3 text-zinc-500">
          <div className="p-1.5 bg-zinc-900 rounded-lg">{icon}</div>
          <span className="text-[10px] mono-label">{label}</span>
        </div>
      </td>
      {candidates.map(c => (
        <td key={c.id} className="py-6 px-6 text-sm text-zinc-300 font-mono">
          {renderer ? renderer(c) : (field ? String(c[field]) : '-')}
        </td>
      ))}
    </tr>
  );
}

function CandidateCard({ candidate, onSelect, isSelected }: { candidate: CandidateInfo; onSelect: () => void; isSelected: boolean }) {
  return (
    <div className={`p-8 rounded-[2.5rem] border bg-zinc-900/30 transition-all group ${isSelected ? 'border-white' : 'border-zinc-800'}`}>
      <div className="flex items-start justify-between mb-8">
        <img 
          src={candidate.imageUrl} 
          className="w-20 h-20 rounded-[1.5rem] object-cover border border-zinc-800 group-hover:border-zinc-600 transition-colors" 
          alt={candidate.name} 
        />
        <button 
          onClick={onSelect}
          className={`p-3 rounded-2xl transition-all ${isSelected ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-500 hover:text-white'}`}
        >
          {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>
      
      <div className="space-y-6">
        <div>
          <h4 className="text-2xl font-display font-bold text-white mb-1">{candidate.name}</h4>
          <span className="text-[10px] mono-label text-zinc-500 uppercase tracking-widest">{candidate.party}</span>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <MapPinIcon className="w-4 h-4 text-zinc-700" />
            <span className="text-xs text-zinc-400 font-mono">{candidate.constituency}</span>
          </div>
          <div className="flex items-center gap-3">
            <Gavel className={`w-4 h-4 ${candidate.criminalCases > 0 ? 'text-red-500' : 'text-emerald-500'}`} />
            <span className="text-xs text-zinc-400 font-mono">
              {candidate.criminalCases} Criminal Disclosure
            </span>
          </div>
        </div>

        <button 
          onClick={onSelect}
          className="w-full py-4 mt-2 border border-zinc-800 rounded-full text-[10px] mono-label text-zinc-500 hover:text-white hover:border-white transition-all"
        >
          {isSelected ? 'ACTIVE IN COMPARE' : 'ADD TO COMPARE'}
        </button>
      </div>
    </div>
  );
}

function MapPinIcon(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
