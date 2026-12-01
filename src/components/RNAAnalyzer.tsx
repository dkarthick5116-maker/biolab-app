import { useState, useMemo, ChangeEvent } from 'react';
import {
  FileCode,
  ArrowLeft,
  Copy,
  Download,
  Check,
  Upload,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Filter
} from 'lucide-react';
import {
  parseRNAFastaOrRaw,
  validateRNA,
  calculateRNAStats,
  getRNAReverse,
  getRNAComplement,
  getRNAReverseComplement,
  translateRNAToProtein,
  findRNAORFs,
  RNAStats,
  RNAORFResult
} from '../utils/rnaEngine';

interface RNAAnalyzerProps {
  onBack: () => void;
  onRecordActivity?: (item: { toolName: string; description: string; viewId: string }) => void;
}

export default function RNAAnalyzer({ onBack, onRecordActivity }: RNAAnalyzerProps) {
  const [inputText, setInputText] = useState('');
  const [headerName, setHeaderName] = useState('RNA_Sample');
  const [activeTab, setActiveTab] = useState<'overview' | 'composition' | 'operations' | 'translation' | 'orfs'>('overview');
  const [frame, setFrame] = useState<number>(1);
  const [minOrfLength, setMinOrfLength] = useState<number>(30);
  const [includeReverseStrand, setIncludeReverseStrand] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Analysis State
  const [analyzedSeq, setAnalyzedSeq] = useState<string>('');
  const [stats, setStats] = useState<RNAStats | null>(null);
  const [reverseSeq, setReverseSeq] = useState('');
  const [complementSeq, setComplementSeq] = useState('');
  const [revCompSeq, setRevCompSeq] = useState('');
  const [translatedProtein, setTranslatedProtein] = useState('');
  const [orfs, setOrfs] = useState<RNAORFResult[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Live input preview
  const parsedPreview = useMemo(() => parseRNAFastaOrRaw(inputText), [inputText]);
  const liveLength = parsedPreview.rawSeq.length;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const downloadFile = (filename: string, content: string, mime = 'text/plain') => {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setInputText(content);
      const { header } = parseRNAFastaOrRaw(content);
      if (header) setHeaderName(header);
      setValidationError(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRunAnalysis = () => {
    const { header, rawSeq } = parseRNAFastaOrRaw(inputText);
    setHeaderName(header);

    if (!rawSeq) {
      setValidationError('Please enter or upload an RNA sequence to analyze.');
      setStats(null);
      return;
    }

    const validation = validateRNA(rawSeq);
    if (!validation.isValid) {
      if (validation.hasDNAThymine) {
        setValidationError(`Sequence contains Thymine ('T'). RNA uses Uracil ('U'). Check if your input is DNA.`);
      } else {
        const firstBad = validation.invalidPositions[0];
        setValidationError(`Invalid character '${firstBad.char}' at position ${firstBad.index}. Standard RNA allows A, U, G, C and IUPAC ambiguity symbols.`);
      }
      setStats(null);
      return;
    }

    setValidationError(null);
    const cleanSeq = validation.cleaned;
    setAnalyzedSeq(cleanSeq);

    const calculatedStats = calculateRNAStats(cleanSeq);
    setStats(calculatedStats);

    const rev = getRNAReverse(cleanSeq);
    const comp = getRNAComplement(cleanSeq);
    const rc = getRNAReverseComplement(cleanSeq);

    setReverseSeq(rev);
    setComplementSeq(comp);
    setRevCompSeq(rc);

    setTranslatedProtein(translateRNAToProtein(cleanSeq, frame));
    setOrfs(findRNAORFs(cleanSeq, minOrfLength, includeReverseStrand));

    if (onRecordActivity) {
      onRecordActivity({
        toolName: 'RNA Analyzer',
        description: `Analyzed ${cleanSeq.length} nt RNA sequence (${header})`,
        viewId: 'rna-analyzer'
      });
    }
  };

  const handleFrameChange = (newFrame: number) => {
    setFrame(newFrame);
    if (analyzedSeq) {
      setTranslatedProtein(translateRNAToProtein(analyzedSeq, newFrame));
    }
  };

  const handleOrfFilterApply = (minLen: number, withRev: boolean) => {
    setMinOrfLength(minLen);
    setIncludeReverseStrand(withRev);
    if (analyzedSeq) {
      setOrfs(findRNAORFs(analyzedSeq, minLen, withRev));
    }
  };

  const exportORFsAsCSV = () => {
    if (orfs.length === 0) return;
    const rows = [
      ['Frame', 'Strand', 'Start', 'End', 'Length_nt', 'Peptide_Length_aa', 'Protein_Sequence'],
      ...orfs.map(o => [
        `+${o.frame}`,
        o.strand,
        o.start,
        o.end,
        o.length,
        o.protein.length,
        `"${o.protein}"`
      ])
    ];
    const csvContent = rows.map(r => r.join(',')).join('\n');
    downloadFile(`${headerName}_ORFs.csv`, csvContent, 'text/csv');
  };

  const exportAnalysisJSON = () => {
    if (!stats) return;
    const report = {
      header: headerName,
      length: stats.length,
      gcPercent: `${stats.gcPercent}%`,
      auPercent: `${stats.auPercent}%`,
      nucleotideCounts: stats.counts,
      percentages: stats.percentages,
      orfsFound: orfs.length,
      generatedBy: 'BioLab 2.0 RNA Sequence Analyzer'
    };
    downloadFile(`${headerName}_report.json`, JSON.stringify(report, null, 2), 'application/json');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(139, 124, 255, 0.12)', border: '1px solid rgba(139, 124, 255, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileCode size={24} color="#8B7CFF" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 700, color: '#F1F5F9' }}>
              RNA Sequence Analyzer
            </h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94A3B8' }}>
              Analyze RNA composition, nucleotide properties, and coding potential.
            </p>
          </div>
        </div>

        <button
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#162338',
            border: '1px solid #1E293B',
            color: '#F1F5F9',
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '0.85rem',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      {/* Sequence Input Panel */}
      <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '14px', padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F1F5F9' }}>
            Sequence Input (FASTA or Raw RNA)
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <label style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#0F1929',
              border: '1px solid #1E293B',
              color: '#94A3B8',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: 'pointer'
            }}>
              <Upload size={14} /> Upload (.fa/.rna/.txt)
              <input
                type="file"
                accept=".fasta,.fa,.rna,.txt"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </label>
            <button
              onClick={() => {
                setInputText('>mRNA_Transcript_Sample\nAUGGCCAUUGUAAUGGGCCGCUGAAAGGGUGCCCGAUAG');
                setHeaderName('mRNA_Transcript_Sample');
                setValidationError(null);
              }}
              style={{
                backgroundColor: '#0F1929',
                border: '1px solid #1E293B',
                color: '#19C5D8',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              Load Sample
            </button>
            <button
              onClick={() => {
                setInputText('');
                setStats(null);
                setValidationError(null);
                setAnalyzedSeq('');
              }}
              style={{
                backgroundColor: '#0F1929',
                border: '1px solid #1E293B',
                color: '#EF4444',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              <RotateCcw size={14} style={{ display: 'inline', marginRight: '4px' }} /> Clear
            </button>
          </div>
        </div>

        <textarea
          rows={5}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste RNA sequence here (e.g. >Sample\nAUGGCCAUUGUAAUGGGCCGCUGAAAGGGUGCCCGAUAG)..."
          style={{
            width: '100%',
            backgroundColor: '#0B1120',
            border: validationError ? '1px solid #EF4444' : '1px solid #1E293B',
            borderRadius: '10px',
            padding: '12px',
            color: '#F1F5F9',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            boxSizing: 'border-box',
            outline: 'none',
            resize: 'vertical'
          }}
        />

        {/* Input Validation & Actions Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>
            Current Input: <strong style={{ color: '#19C5D8' }}>{liveLength} nt</strong>
          </span>
          <button
            onClick={handleRunAnalysis}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#8B7CFF',
              color: '#0B1120',
              fontWeight: 700,
              border: 'none',
              borderRadius: '8px',
              padding: '9px 18px',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}
          >
            <Play size={15} fill="#0B1120" /> Analyze RNA
          </button>
        </div>

        {validationError && (
          <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', gap: '8px', color: '#FCA5A5', fontSize: '0.85rem' }}>
            <AlertTriangle size={16} color="#EF4444" />
            <span>{validationError}</span>
          </div>
        )}
      </div>

      {/* Results Workspace */}
      {stats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Key Metrics Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>Length</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#19C5D8', marginTop: '4px' }}>{stats.length} nt</div>
            </div>
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>GC Content</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#8B7CFF', marginTop: '4px' }}>{stats.gcPercent}%</div>
            </div>
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>AU Content</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#27C98B', marginTop: '4px' }}>{stats.auPercent}%</div>
            </div>
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', padding: '16px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>Ambiguous Bases</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: stats.counts.Ambiguous > 0 ? '#F59E0B' : '#64748B', marginTop: '4px' }}>
                {stats.counts.Ambiguous}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {(['overview', 'composition', 'operations', 'translation', 'orfs'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  backgroundColor: activeTab === tab ? '#8B7CFF' : '#162338',
                  color: activeTab === tab ? '#0B1120' : '#94A3B8',
                  border: activeTab === tab ? '1px solid #8B7CFF' : '1px solid #1E293B',
                  textTransform: 'capitalize',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab === 'orfs' ? 'ORF Finder' : tab}
              </button>
            ))}
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '1rem', color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} color="#8B7CFF" /> RNA Sequence Visualization
                </h3>
                <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: '#94A3B8' }}>
                  Color coded: <span style={{ color: '#27C98B' }}>A (Green)</span>, <span style={{ color: '#EF4444' }}>U (Red)</span>, <span style={{ color: '#F59E0B' }}>G (Orange)</span>, <span style={{ color: '#38BDF8' }}>C (Blue)</span>.
                </p>
                <div style={{ backgroundColor: '#0B1120', border: '1px solid #1E293B', borderRadius: '8px', padding: '12px', maxHeight: '180px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.85rem', letterSpacing: '0.1em', wordBreak: 'break-all', lineHeight: 1.6 }}>
                  {analyzedSeq.split('').map((base, idx) => {
                    let color = '#94A3B8';
                    if (base === 'A') color = '#27C98B';
                    else if (base === 'U') color = '#EF4444';
                    else if (base === 'G') color = '#F59E0B';
                    else if (base === 'C') color = '#38BDF8';
                    return <span key={idx} style={{ color }}>{base}</span>;
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  onClick={() => downloadFile(`${headerName}.rna.fasta`, `>${headerName}\n${analyzedSeq}\n`)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: '#F1F5F9', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  <Download size={14} /> Download FASTA
                </button>
                <button
                  onClick={exportAnalysisJSON}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: '#8B7CFF', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  <Download size={14} /> Export Report (JSON)
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Composition */}
          {activeTab === 'composition' && (
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', color: '#F1F5F9' }}>Nucleotide Distribution & Balance</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
                {[
                  { base: 'Adenine (A)', count: stats.counts.A, pct: stats.percentages.A, color: '#27C98B' },
                  { base: 'Uracil (U)', count: stats.counts.U, pct: stats.percentages.U, color: '#EF4444' },
                  { base: 'Guanine (G)', count: stats.counts.G, pct: stats.percentages.G, color: '#F59E0B' },
                  { base: 'Cytosine (C)', count: stats.counts.C, pct: stats.percentages.C, color: '#38BDF8' },
                  { base: 'Ambiguous', count: stats.counts.Ambiguous, pct: stats.percentages.Ambiguous, color: '#94A3B8' }
                ].map((item) => (
                  <div key={item.base}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span style={{ color: '#F1F5F9' }}>{item.base}: <strong>{item.count}</strong></span>
                      <span style={{ color: '#94A3B8' }}>{item.pct}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', backgroundColor: '#0B1120', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${item.pct}%`, height: '100%', backgroundColor: item.color }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Ratio Comparison Bar */}
              <div style={{ padding: '14px', backgroundColor: '#0F1929', borderRadius: '8px', border: '1px solid #1E293B' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ color: '#8B7CFF' }}>GC Content: {stats.gcPercent}%</span>
                  <span style={{ color: '#27C98B' }}>AU Content: {stats.auPercent}%</span>
                </div>
                <div style={{ display: 'flex', width: '100%', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: `${stats.gcPercent}%`, backgroundColor: '#8B7CFF' }} />
                  <div style={{ width: `${stats.auPercent}%`, backgroundColor: '#27C98B' }} />
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Operations */}
          {activeTab === 'operations' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { title: 'Reverse RNA Strand (3\' → 5\')', key: 'rev', seq: reverseSeq, filename: 'reverse.rna' },
                { title: 'Complement RNA Strand (5\' → 3\')', key: 'comp', seq: complementSeq, filename: 'complement.rna' },
                { title: 'Reverse Complement RNA Strand (5\' → 3\')', key: 'rc', seq: revCompSeq, filename: 'rev_complement.rna' }
              ].map(op => (
                <div key={op.key} style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F1F5F9' }}>{op.title}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleCopy(op.seq, op.key)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: copiedKey === op.key ? '#27C98B' : '#94A3B8', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        {copiedKey === op.key ? <Check size={13} /> : <Copy size={13} />} Copy
                      </button>
                      <button
                        onClick={() => downloadFile(`${headerName}_${op.filename}.fa`, `>${headerName}_${op.filename}\n${op.seq}\n`)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: '#19C5D8', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        <Download size={13} /> Download
                      </button>
                    </div>
                  </div>
                  <pre style={{ margin: 0, backgroundColor: '#0B1120', padding: '10px', borderRadius: '6px', color: '#F1F5F9', fontSize: '0.8rem', overflowX: 'auto', fontFamily: 'monospace' }}>
                    {op.seq}
                  </pre>
                </div>
              ))}
            </div>
          )}

          {/* Tab 4: Translation */}
          {activeTab === 'translation' && (
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '0.85rem', color: '#94A3B8' }}>Reading Frame:</label>
                  <select
                    value={frame}
                    onChange={(e) => handleFrameChange(Number(e.target.value))}
                    style={{ backgroundColor: '#0B1120', color: '#F1F5F9', border: '1px solid #1E293B', borderRadius: '6px', padding: '4px 8px', fontSize: '0.85rem', outline: 'none' }}
                  >
                    <option value={1}>Frame +1</option>
                    <option value={2}>Frame +2</option>
                    <option value={3}>Frame +3</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => handleCopy(translatedProtein, 'prot')}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: copiedKey === 'prot' ? '#27C98B' : '#94A3B8', padding: '5px 10px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                  >
                    {copiedKey === 'prot' ? <Check size={13} /> : <Copy size={13} />} Copy Peptide
                  </button>
                  <button
                    onClick={() => downloadFile(`${headerName}_protein_frame${frame}.faa`, `>${headerName}_frame_${frame}\n${translatedProtein}\n`)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: '#19C5D8', padding: '5px 10px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                  >
                    <Download size={13} /> Export FASTA (.faa)
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginBottom: '8px' }}>
                Protein Length: <strong style={{ color: '#19C5D8' }}>{translatedProtein.length} aa</strong>
              </div>
              <pre style={{ backgroundColor: '#0B1120', padding: '12px', borderRadius: '8px', color: '#F1F5F9', fontSize: '0.85rem', overflowX: 'auto', fontFamily: 'monospace', letterSpacing: '0.05em' }}>
                {translatedProtein || 'No complete codons available in this frame.'}
              </pre>
            </div>
          )}

          {/* Tab 5: ORF Finder */}
          {activeTab === 'orfs' && (
            <div style={{ backgroundColor: '#162338', border: '1px solid #1E293B', borderRadius: '12px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Filter size={15} color="#94A3B8" />
                    <label style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Min Length:</label>
                    <select
                      value={minOrfLength}
                      onChange={(e) => handleOrfFilterApply(Number(e.target.value), includeReverseStrand)}
                      style={{ backgroundColor: '#0B1120', color: '#F1F5F9', border: '1px solid #1E293B', borderRadius: '6px', padding: '4px 8px', fontSize: '0.8rem' }}
                    >
                      <option value={15}>15 nt (5 aa)</option>
                      <option value={30}>30 nt (10 aa)</option>
                      <option value={60}>60 nt (20 aa)</option>
                      <option value={90}>90 nt (30 aa)</option>
                    </select>
                  </div>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#94A3B8', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={includeReverseStrand}
                      onChange={(e) => handleOrfFilterApply(minOrfLength, e.target.checked)}
                    />
                    Include (-) Strand ORFs
                  </label>
                </div>

                {orfs.length > 0 && (
                  <button
                    onClick={exportORFsAsCSV}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0F1929', border: '1px solid #1E293B', color: '#27C98B', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    <Download size={14} /> Export Table (.csv)
                  </button>
                )}
              </div>

              {orfs.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#0B1120', border: '1px dashed #1E293B', borderRadius: '8px' }}>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#94A3B8' }}>
                    No Open Reading Frames found meeting the criteria (Start: AUG, Stop: UAA/UAG/UGA, Length ≥ {minOrfLength} nt).
                  </p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #1E293B', color: '#94A3B8' }}>
                        <th style={{ padding: '8px' }}>Frame</th>
                        <th style={{ padding: '8px' }}>Strand</th>
                        <th style={{ padding: '8px' }}>Start</th>
                        <th style={{ padding: '8px' }}>End</th>
                        <th style={{ padding: '8px' }}>Length</th>
                        <th style={{ padding: '8px' }}>Peptide</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orfs.map((orf, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid rgba(30, 41, 59, 0.5)' }}>
                          <td style={{ padding: '8px', color: '#19C5D8' }}>+{orf.frame}</td>
                          <td style={{ padding: '8px' }}>{orf.strand}</td>
                          <td style={{ padding: '8px' }}>{orf.start}</td>
                          <td style={{ padding: '8px' }}>{orf.end}</td>
                          <td style={{ padding: '8px' }}>{orf.length} nt</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace', color: '#F1F5F9' }}>{orf.protein}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
                                  }
