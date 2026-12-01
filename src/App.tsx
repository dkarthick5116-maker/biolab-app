import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Compass, 
  Dna, 
  Binary, 
  FlaskConical, 
  GitCompare, 
  Network, 
  Cpu, 
  Atom, 
  Database, 
  History, 
  Bookmark, 
  Settings, 
  Search, 
  Menu, 
  X, 
  Star, 
  ChevronRight, 
  ExternalLink 
} from 'lucide-react';

interface ToolItem {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: 'Coming Soon' | 'In Development';
}

const TOOLS_DATA: ToolItem[] = [
  { id: 'dna-analyzer', name: 'DNA Analyzer', category: 'Sequence Analysis', description: 'Base frequency calculation, GC/AT skew, reverse complement generation, and sequence validation.', badge: 'Coming Soon' },
  { id: 'rna-analyzer', name: 'RNA Analyzer', category: 'Sequence Analysis', description: 'RNA transcription, secondary structure folding prediction, and codon usage metrics.', badge: 'Coming Soon' },
  { id: 'protein-analyzer', name: 'Protein Analyzer', category: 'Proteomics', description: 'Molecular weight estimation, isoelectric point (pI), and hydropathy profiling.', badge: 'Coming Soon' },
  { id: 'sequence-alignment', name: 'Sequence Alignment', category: 'Sequence Comparison', description: 'Pairwise local (Smith-Waterman) and global (Needleman-Wunsch) alignment matrices.', badge: 'Coming Soon' },
  { id: 'dot-matrix', name: 'Dot Matrix', category: 'Sequence Comparison', description: 'Visual recurrence analysis of repeats, inversions, and sequence similarities.', badge: 'Coming Soon' },
  { id: 'blast-search', name: 'BLAST Search', category: 'Sequence Comparison', description: 'Heuristic biological sequence comparison engine against local and remote reference catalogs.', badge: 'Coming Soon' },
];

export default function App() {
  const [currentRoute, setCurrentRoute] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'explore', label: 'Explore Tools', icon: Compass },
    { id: 'dna', label: 'DNA Tools', icon: Dna },
    { id: 'rna', label: 'RNA Tools', icon: Binary },
    { id: 'protein', label: 'Protein Tools', icon: FlaskConical },
    { id: 'alignment', label: 'Sequence Comparison', icon: GitCompare },
    { id: 'genomics', label: 'Genomics', icon: Network },
    { id: 'proteomics', label: 'Proteomics', icon: Cpu },
    { id: 'molecular', label: 'Molecular Biology', icon: Atom },
    { id: 'databases', label: 'Biological Databases', icon: Database },
    { id: 'history', label: 'Analysis History', icon: History },
    { id: 'favorites', label: 'Favorites', icon: Bookmark },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9] flex overflow-x-hidden">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111C2E] border-r border-[#1E293B] transform transition-transform duration-200 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="h-16 flex items-center px-6 border-b border-[#1E293B] gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#19C5D8] to-[#8B7CFF] flex items-center justify-center font-bold text-[#0B1120]">
            B2
          </div>
          <span className="font-bold text-lg tracking-wide text-[#F1F5F9]">BioLab <span className="text-[#19C5D8]">2.0</span></span>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentRoute(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#162338] text-[#19C5D8] border-l-2 border-[#19C5D8]' 
                    : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#162338]/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#19C5D8]' : 'text-[#94A3B8]'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Wrapper */}
      <div className={`flex-1 flex flex-col transition-all duration-200 ${isSidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        {/* Topbar */}
        <header className="h-16 bg-[#111C2E] border-b border-[#1E293B] px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-[#94A3B8] hover:text-[#F1F5F9] focus:outline-none"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative w-64 md:w-96">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#94A3B8]" />
              <input 
                type="text"
                placeholder="Search biological tools, databases, sequences..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#162338] border border-[#1E293B] rounded-lg pl-9 pr-4 py-2 text-sm text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#19C5D8]"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#162338] text-[#27C98B] border border-[#1E293B]">
              Engine Ready
            </span>
          </div>
        </header>

        {/* View Router / Content Area */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {currentRoute === 'dashboard' && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="bg-[#162338] border border-[#1E293B] rounded-2xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-96 h-96 bg-[#19C5D8]/5 rounded-full blur-3xl pointer-events-none" />
                <h1 className="text-2xl md:text-3xl font-bold text-[#F1F5F9] mb-2">Welcome to BioLab 2.0</h1>
                <p className="text-[#94A3B8] max-w-2xl text-sm md:text-base">
                  Your intelligent workspace for biological sequence analysis, database exploration, and scientific discovery.
                </p>
              </div>

              {/* Quick Access Tools */}
              <div>
                <h2 className="text-lg font-semibold text-[#F1F5F9] mb-4">Quick Access Tools</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {TOOLS_DATA.map((tool) => (
                    <div 
                      key={tool.id}
                      onClick={() => setCurrentRoute('explore')}
                      className="bg-[#162338] border border-[#1E293B] rounded-xl p-5 hover:border-[#19C5D8]/50 transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#111C2E] text-[#19C5D8]">
                            {tool.category}
                          </span>
                          <button 
                            onClick={(e) => toggleFavorite(tool.id, e)}
                            className="text-[#94A3B8] hover:text-[#F4B860]"
                          >
                            <Star className={`w-4 h-4 ${favorites.includes(tool.id) ? 'fill-[#F4B860] text-[#F4B860]' : ''}`} />
                          </button>
                        </div>
                        <h3 className="text-base font-medium text-[#F1F5F9] group-hover:text-[#19C5D8] transition-colors mb-1">
                          {tool.name}
                        </h3>
                        <p className="text-xs text-[#94A3B8] line-clamp-2">
                          {tool.description}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#1E293B]/50 text-xs text-[#94A3B8]">
                        <span className="text-[#F4B860]">{tool.badge}</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#19C5D8]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity Empty State */}
              <div className="bg-[#162338] border border-[#1E293B] rounded-xl p-8 text-center">
                <History className="w-8 h-8 text-[#94A3B8] mx-auto mb-3 opacity-50" />
                <h3 className="text-sm font-medium text-[#F1F5F9] mb-1">Recent Activity</h3>
                <p className="text-xs text-[#94A3B8]">No analyses yet. Your completed analyses will appear here.</p>
              </div>
            </div>
          )}

          {currentRoute === 'explore' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#F1F5F9] mb-1">Explore Tools</h1>
                <p className="text-sm text-[#94A3B8]">Browse available bioinformatics modules and pipeline utilities.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {TOOLS_DATA.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.description.toLowerCase().includes(searchQuery.toLowerCase())).map((tool) => (
                  <div key={tool.id} className="bg-[#162338] border border-[#1E293B] rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#111C2E] text-[#19C5D8]">{tool.category}</span>
                      <h3 className="text-base font-medium text-[#F1F5F9] mt-2 mb-1">{tool.name}</h3>
                      <p className="text-xs text-[#94A3B8]">{tool.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#1E293B]/50 flex justify-between items-center text-xs text-[#94A3B8]">
                      <span>Status: <strong className="text-[#F4B860]">{tool.badge}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentRoute === 'databases' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#F1F5F9] mb-1">Biological Databases</h1>
                <p className="text-sm text-[#94A3B8]">External repository status and connectivity registry.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'NCBI', desc: 'National Center for Biotechnology Information Entrez API', status: 'Integration planned' },
                  { name: 'UniProt', desc: 'Universal Protein Resource functional catalog', status: 'Integration planned' },
                  { name: 'EMBL-EBI', desc: 'European Bioinformatics Institute programmatic tools', status: 'Integration planned' },
                  { name: 'Ensembl', desc: 'Vertebrate genome annotation and variation data service', status: 'Integration planned' },
                  { name: 'PDB', desc: 'Protein Data Bank 3D macromolecular structures', status: 'Not connected' },
                  { name: 'KEGG', desc: 'Kyoto Encyclopedia of Genes and Genomes pathway sets', status: 'Not connected' },
                ].map((db, idx) => (
                  <div key={idx} className="bg-[#162338] border border-[#1E293B] rounded-xl p-5 flex justify-between items-center">
                    <div>
                      <h3 className="font-medium text-[#F1F5F9]">{db.name}</h3>
                      <p className="text-xs text-[#94A3B8] mt-0.5">{db.desc}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded text-xs font-medium bg-[#111C2E] text-[#F4B860] border border-[#1E293B] whitespace-nowrap">
                      {db.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentRoute === 'history' && (
            <div className="bg-[#162338] border border-[#1E293B] rounded-xl p-12 text-center max-w-xl mx-auto mt-12">
              <History className="w-10 h-10 text-[#94A3B8] mx-auto mb-3 opacity-50" />
              <h2 className="text-base font-semibold text-[#F1F5F9] mb-1">Analysis History</h2>
              <p className="text-xs text-[#94A3B8]">No analyses yet. Your completed analyses will appear here.</p>
            </div>
          )}

          {currentRoute === 'favorites' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#F1F5F9] mb-1">Favorites</h1>
                <p className="text-sm text-[#94A3B8]">Your bookmarked bioinformatics tools.</p>
              </div>
              {favorites.length === 0 ? (
                <div className="bg-[#162338] border border-[#1E293B] rounded-xl p-12 text-center max-w-xl mx-auto">
                  <Bookmark className="w-10 h-10 text-[#94A3B8] mx-auto mb-3 opacity-50" />
                  <p className="text-xs text-[#94A3B8]">No favorites pinned yet. Click the star icon on any tool card to bookmark it.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {TOOLS_DATA.filter(t => favorites.includes(t.id)).map((tool) => (
                    <div key={tool.id} className="bg-[#162338] border border-[#1E293B] rounded-xl p-5">
                      <h3 className="font-medium text-[#F1F5F9] mb-1">{tool.name}</h3>
                      <p className="text-xs text-[#94A3B8]">{tool.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentRoute === 'settings' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h1 className="text-2xl font-bold text-[#F1F5F9] mb-1">Settings</h1>
                <p className="text-sm text-[#94A3B8]">Configure workspace preferences and local environment parameters.</p>
              </div>
              <div className="bg-[#162338] border border-[#1E293B] rounded-xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-[#F1F5F9]">Application Version</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">BioLab 2.0 Foundation (Step 1)</p>
                </div>
                <div className="pt-4 border-t border-[#1E293B]">
                  <h3 className="text-sm font-medium text-[#F1F5F9]">Execution Mode</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">Client-side React 18 + Vite + Tailwind CSS</p>
                </div>
              </div>
            </div>
          )}

          {['dna', 'rna', 'protein', 'alignment', 'genomics', 'proteomics', 'molecular'].includes(currentRoute) && (
            <div className="bg-[#162338] border border-[#1E293B] rounded-xl p-12 text-center max-w-xl mx-auto mt-12">
              <Atom className="w-10 h-10 text-[#19C5D8] mx-auto mb-3 animate-pulse" />
              <h2 className="text-lg font-semibold text-[#F1F5F9] mb-2">Module Reserved for Step 2</h2>
              <p className="text-xs text-[#94A3B8]">
                Biological calculation engines, sequence parsers, and interactive workflows for this domain will be implemented in the upcoming development phase.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
      }
