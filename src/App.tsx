import React, { useState } from 'react';
import { Menu, X, Dna, Database, Atom, History, Settings, Bookmark, LayoutDashboard, Compass } from 'lucide-react';
import { parseFastaOrRaw, validateAndCleanDNA, calculateStats, getReverseComplement, transcribeDNA, translateDNA, findORFs, DNAStats, ORFResult } from './utils/dnaEngine';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'dna-analyzer'>('dashboard');
  const [dnaInput, setDnaInput] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'composition' | 'operations' | 'translation' | 'orfs'>('overview');
  const [frame, setFrame] = useState(1);
  const [stats, setStats] = useState<DNAStats | null>(null);
  const [rcSeq, setRcSeq] = useState('');
  const [rnaSeq, setRnaSeq] = useState('');
  const [proteinSeq, setProteinSeq] = useState('');
  const [orfs, setOrfs] = useState<ORFResult[]>([]);

  const handleAnalyze = () => {
    const { rawSeq } = parseFastaOrRaw(dnaInput);
    const validation = validateAndCleanDNA(rawSeq);

    if (!validation.isValid || rawSeq.length === 0) {
      alert('Please provide a valid DNA sequence.');
      return;
    }

    const cleaned = validation.cleaned;
    setStats(calculateStats(cleaned));
    setRcSeq(getReverseComplement(cleaned));
    setRnaSeq(transcribeDNA(cleaned));
    setProteinSeq(translateDNA(cleaned, frame));
    setOrfs(findORFs(cleaned));
  };

  const handleFrameChange = (newFrame: number) => {
    setFrame(newFrame);
    const { rawSeq } = parseFastaOrRaw(dnaInput);
    const validation = validateAndCleanDNA(rawSeq);
    if (validation.isValid && rawSeq.length > 0) {
      setProteinSeq(translateDNA(validation.cleaned, newFrame));
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0B1120', color: '#F1F5F9', fontFamily: 'sans-serif' }}>
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 90 }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: '260px',
          backgroundColor: '#0F1929',
          borderRight: '1px solid #1E293B',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 100,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease',
        }}
        className="sidebar-responsive"
      >
        <div style={{ height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', borderBottom: '1px solid #1E293B' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #19C5D8, #8B7CFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B1120', fontWeight: 'bold' }}>
              B2
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>BioLab <span style={{ color: '#19C5D8' }}>2.0</span></span>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <nav style={{ padding: '16px 12px' }}>
          <div style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', padding: '8px 12px' }}>Overview</div>
          <button
            onClick={() => { setActiveView('dashboard'); setSidebarOpen(false); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: activeView === 'dashboard' ? '#162338' : 'none', color: activeView === 'dashboard' ? '#19C5D8' : '#94A3B8', border: 'none', borderRadius: '6px', textAlign: 'left', cursor: 'pointer', marginBottom: '4px' }}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>
          <button
            onClick={() => { setActiveView('dna-analyzer'); setSidebarOpen(false); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: activeView === 'dna-analyzer' ? '#162338' : 'none', color: activeView === 'dna-analyzer' ? '#19C5D8' : '#94A3B8', border: 'none', borderRadius: '6px', textAlign: 'left', cursor: 'pointer', marginBottom: '4px' }}
          >
            <Dna size={16} /> DNA Analyzer
          </button>
        </nav>
      </aside>

      {/* Main Container */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
        {/* Topbar */}
        <header style={{ height: '64px', backgroundColor: '#111C2E', borderBottom: '1px solid #1E293B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', position: 'sticky', top: 0, zIndex: 80 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setSidebarOpen(true)}
              style={{ background: 'none', border: 'none', color: '#F1F5F9', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <Menu size={24} />
            </button>
            <span style={{ fontSize: '0.9rem', color: '#94A3B8' }}>Bioinformatics Workstation</span>
          </div>
          <span style={{ fontSize: '0.75rem', backgroundColor: '#162338', border: '1px solid #1E293B', color: '#27C98B', padding: '4px 10px', borderRadius: '12px' }}>
            ● Engine Ready
          </span>
        </header>

        {/* Content Body */}
        <div style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          {activeView === 'dashboard' ? (
            <div>
              <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
                <h1 style={{ margin: '0 0 8px 0', fontSize: '1.5rem' }}>Welcome to BioLab 2.0</h1>
                <p style={{ margin: 0, color: '#94A3B8' }}>Your intelligent workspace for biological sequence analysis and discovery.</p>
              </div>

              <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Quick Access Tools</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                <div
                  onClick={() => setActiveView('dna-analyzer')}
                  style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <Dna size={24} color="#19C5D8" />
                    <span style={{ fontSize: '0.75rem', color: '#27C98B', backgroundColor: 'rgba(39, 201, 139, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>Ready</span>
                  </div>
                  <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem' }}>DNA Analyzer</h3>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Base composition, reverse complement, translation, and ORF detection.</p>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h1 style={{ margin: '0 0 4px 0', fontSize: '1.4rem' }}>DNA Sequence Analyzer</h1>
                  <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.85rem' }}>Analyze nucleotide composition and open reading frames.</p>
                </div>
                <button
                  onClick={() => setActiveView('dashboard')}
                  style={{ backgroundColor: '#162338', border: '1px solid #1E293B', color: '#F1F5F9', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  ← Back
                </button>
              </div>

              {/* Input Area */}
              <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
                <textarea
                  rows={4}
                  value={dnaInput}
                  onChange={(e) => setDnaInput(e.target.value)}
                  placeholder="Paste FASTA or raw sequence (e.g. ATGGCCATTGTA)..."
                  style={{ width: '100%', backgroundColor: '#0B1120', border: '1px solid #1E293B', borderRadius: '8px', padding: '10px', color: '#F1F5F9', boxSizing: 'border-box', outline: 'none' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                  <button
                    onClick={() => setDnaInput('>Sample\nATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG')}
                    style={{ background: 'none', border: 'none', color: '#19C5D8', cursor: 'pointer', fontSize: '0.8rem' }}
                  >
                    Load Sample
                  </button>
                  <button
                    onClick={handleAnalyze}
                    style={{ backgroundColor: '#19C5D8', color: '#0B1120', border: 'none', borderRadius: '6px', padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Analyze DNA
                  </button>
                </div>
              </div>

              {/* Stats & Tabs */}
              {stats && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Length</span>
                      <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#19C5D8' }}>{stats.length} bp</div>
                    </div>
                    <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>GC Content</span>
                      <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#8B7CFF' }}>{stats.gcPercent}%</div>
                    </div>
                    <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>AT Content</span>
                      <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#27C98B' }}>{stats.atPercent}%</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto' }}>
                    {(['overview', 'composition', 'operations', 'translation', 'orfs'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                          backgroundColor: activeTab === tab ? '#19C5D8' : '#162338',
                          color: activeTab === tab ? '#0B1120' : '#F1F5F9',
                          border: '1px solid #1E293B',
                          borderRadius: '6px',
                          padding: '6px 14px',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          textTransform: 'capitalize'
                        }}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px' }}>
                    {activeTab === 'composition' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
                        <div>A: {stats.counts.A} ({stats.percentages.A}%)</div>
                        <div>T: {stats.counts.T} ({stats.percentages.T}%)</div>
                        <div>G: {stats.counts.G} ({stats.percentages.G}%)</div>
                        <div>C: {stats.counts.C} ({stats.percentages.C}%)</div>
                        <div>Ambiguous: {stats.counts.Ambiguous} ({stats.percentages.Ambiguous}%)</div>
                      </div>
                    )}

                    {activeTab === 'operations' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div>
                          <div style={{ fontSize: '0.85rem', color: '#94A3B8' }}>Reverse Complement:</div>
                          <pre style={{ backgroundColor: '#0B1120', padding: '8px', borderRadius: '6px', overflowX: 'auto', fontSize: '0.8rem' }}>{rcSeq}</pre>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.85rem', color: '#94A3B8' }}>Transcription (RNA):</div>
                          <pre style={{ backgroundColor: '#0B1120', padding: '8px', borderRadius: '6px', overflowX: 'auto', fontSize: '0.8rem' }}>{rnaSeq}</pre>
                        </div>
                      </div>
                    )}

                    {activeTab === 'translation' && (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.85rem', color: '#94A3B8' }}>Reading Frame:</span>
                          <select
                            value={frame}
                            onChange={(e) => handleFrameChange(Number(e.target.value))}
                            style={{ backgroundColor: '#0B1120', color: '#F1F5F9', border: '1px solid #1E293B', padding: '4px', borderRadius: '4px' }}
                          >
                            <option value={1}>+1</option>
                            <option value={2}>+2</option>
                            <option value={3}>+3</option>
                          </select>
                        </div>
                        <pre style={{ backgroundColor: '#0B1120', padding: '8px', borderRadius: '6px', overflowX: 'auto', fontSize: '0.8rem' }}>{proteinSeq}</pre>
                      </div>
                    )}

                    {activeTab === 'orfs' && (
                      <div>
                        {orfs.length === 0 ? (
                          <div style={{ color: '#94A3B8', fontSize: '0.9rem' }}>No ORFs found meeting criteria.</div>
                        ) : (
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                              <thead>
                                <tr style={{ borderBottom: '1px solid #1E293B', color: '#94A3B8' }}>
                                  <th style={{ padding: '6px' }}>Frame</th>
                                  <th style={{ padding: '6px' }}>Start</th>
                                  <th style={{ padding: '6px' }}>End</th>
                                  <th style={{ padding: '6px' }}>Length</th>
                                </tr>
                              </thead>
                              <tbody>
                                {orfs.map((o, idx) => (
                                  <tr key={idx} style={{ borderBottom: '1px solid #1E293B' }}>
                                    <td style={{ padding: '6px' }}>+{o.frame}</td>
                                    <td style={{ padding: '6px' }}>{o.start}</td>
                                    <td style={{ padding: '6px' }}>{o.end}</td>
                                    <td style={{ padding: '6px' }}>{o.length} bp</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'overview' && (
                      <div style={{ color: '#94A3B8', fontSize: '0.9rem' }}>
                        Sequence verified and parsed. Switch to other tabs to view nucleotide composition, reverse complement, transcription, or open reading frames.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
                        }
