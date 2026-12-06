// src/components/SequenceComparison.tsx (Part 1 of 2)
import React, { useState, useMemo } from 'react';
import {
  SequenceType,
  AlignmentType,
  ScoringParameters,
  validateSequence,
  parseFastaInput,
  computeNeedlemanWunsch,
  computeSmithWaterman,
  computeDotMatrix,
} from '../engines/alignment/alignmentEngine';

interface SequenceComparisonProps {
  onBack: () => void;
}

const SAMPLE_DNA_1 = `>Seq1_WildType\nATGCCGTTAGGCTACGAT`;
const SAMPLE_DNA_2 = `>Seq2_Mutant\nATGTCGTTAGGCT-CGAT`;

const SAMPLE_RNA_1 = `>Seq1_RNA\nAUGCCGUUAGGCUACGAU`;
const SAMPLE_RNA_2 = `>Seq2_RNA\nAUGUCGUUAGGCUACGAU`;

const SAMPLE_PROT_1 = `>Seq1_Protein\nMKTIIALSYIFCLVFA`;
const SAMPLE_PROT_2 = `>Seq2_Protein\nMKTIIALSYIFCLVFA`;

function generateIndicator(seq1: string, seq2: string): string {
  let indicator = '';
  const len = Math.min(seq1.length, seq2.length);
  for (let i = 0; i < len; i++) {
    const c1 = seq1[i];
    const c2 = seq2[i];
    if (c1 === '-' || c2 === '-') {
      indicator += ' ';
    } else if (c1 === c2) {
      indicator += '|';
    } else {
      indicator += '.';
    }
  }
  return indicator;
}

export const SequenceComparison: React.FC<SequenceComparisonProps> = ({ onBack }) => {
  const [seqType, setSeqType] = useState<SequenceType>('dna');
  const [alignType, setAlignType] = useState<AlignmentType>('global');

  const [input1, setInput1] = useState<string>(SAMPLE_DNA_1);
  const [input2, setInput2] = useState<string>(SAMPLE_DNA_2);

  const [activeTab, setActiveTab] = useState<'overview' | 'alignment' | 'statistics' | 'dotmatrix' | 'differences'>('overview');

  const [scoring] = useState<ScoringParameters>({
    match: 2,
    mismatch: -1,
    gapOpen: -2,
    gapExtend: -1,
  });

  const [windowSize, setWindowSize] = useState<number>(3);
  const [threshold, setThreshold] = useState<number>(80);

  const val1 = useMemo(() => validateSequence(input1, seqType), [input1, seqType]);
  const val2 = useMemo(() => validateSequence(input2, seqType), [input2, seqType]);

  const parsed1 = useMemo(() => parseFastaInput(input1), [input1]);
  const parsed2 = useMemo(() => parseFastaInput(input2), [input2]);

  const alignmentResult = useMemo(() => {
    if (!val1.isValid || !val2.isValid) return null;
    if (alignType === 'global') {
      return computeNeedlemanWunsch(val1.cleaned, val2.cleaned, seqType, scoring);
    } else {
      return computeSmithWaterman(val1.cleaned, val2.cleaned, seqType, scoring);
    }
  }, [val1, val2, seqType, alignType, scoring]);

  const dotMatrixPoints = useMemo(() => {
    if (!val1.isValid || !val2.isValid) return [];
    return computeDotMatrix(val1.cleaned, val2.cleaned, windowSize, threshold);
  }, [val1, val2, windowSize, threshold]);

  const handleSwap = () => {
    const temp = input1;
    setInput1(input2);
    setInput2(temp);
  };

  const handleTypeChange = (newType: SequenceType) => {
    setSeqType(newType);
    if (newType === 'dna') {
      setInput1(SAMPLE_DNA_1);
      setInput2(SAMPLE_DNA_2);
    } else if (newType === 'rna') {
      setInput1(SAMPLE_RNA_1);
      setInput2(SAMPLE_RNA_2);
    } else {
      setInput1(SAMPLE_PROT_1);
      setInput2(SAMPLE_PROT_2);
    }
  };

  const handleConvertToU = () => {
    setInput1(prev => prev.replace(/T/g, 'U').replace(/t/g, 'u'));
    setInput2(prev => prev.replace(/T/g, 'U').replace(/t/g, 'u'));
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDifferencesCSV = () => {
    if (!alignmentResult) return;
    const diffs = alignmentResult.differences.filter((d) => d.type !== 'match');
    
    let csvContent = `\ufeff# BioLab 2.0 Difference Report\n`;
    csvContent += `# Algorithm,${alignType === 'global' ? 'Needleman-Wunsch (Global)' : 'Smith-Waterman (Local)'}\n`;
    csvContent += `# Sequence 1,${parsed1.header || 'Sequence 1'}\n`;
    csvContent += `# Sequence 2,${parsed2.header || 'Sequence 2'}\n`;
    csvContent += `Difference Number,Alignment Column,Sequence 1 Position,Sequence 2 Position,Sequence 1 Character,Sequence 2 Character,Difference Type\n`;

    if (diffs.length === 0) {
      csvContent += `#,No sequence differences detected,-,-,-,-,-\n`;
    } else {
      diffs.forEach((d, idx) => {
        const seq1Pos = d.seq1Pos !== null ? d.seq1Pos : 'Gap';
        const seq2Pos = d.seq2Pos !== null ? d.seq2Pos : 'Gap';
        const typeStr = d.type.charAt(0).toUpperCase() + d.type.slice(1);
        csvContent += `${idx + 1},${d.position},${seq1Pos},${seq2Pos},"${d.res1}","${d.res2}",${typeStr}\n`;
      });
    }

    downloadFile(csvContent, 'BioLab2_Differences.csv', 'text/csv;charset=utf-8;');
  };
      // src/components/SequenceComparison.tsx (Part 2 of 2)
  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', color: '#F1F5F9', fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <button
            onClick={onBack}
            style={{
              background: '#1E293B',
              color: '#94A3B8',
              border: '1px solid #334155',
              padding: '6px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
              marginBottom: '10px',
            }}
          >
            ← Back to Workstation
          </button>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#38BDF8' }}>Sequence Comparison & Alignment</h1>
          <p style={{ margin: '4px 0 0', color: '#94A3B8' }}>
            Compare biological sequences and identify similarities, differences, and alignment patterns.
          </p>
        </div>
      </div>

      {/* Control Panel */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', background: '#0F172A', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px', marginBottom: '20px', alignItems: 'center' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#94A3B8', marginBottom: '4px' }}>Sequence Type (Manual Selection)</label>
          <select
            value={seqType}
            onChange={(e) => handleTypeChange(e.target.value as SequenceType)}
            style={{ background: '#0B1120', color: '#fff', border: '1px solid #334155', borderRadius: '6px', padding: '8px 12px' }}
          >
            <option value="dna">DNA (A, T, G, C)</option>
            <option value="rna">RNA (A, U, G, C)</option>
            <option value="protein">Protein (20 Standard AAs)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#94A3B8', marginBottom: '4px' }}>Algorithm</label>
          <select
            value={alignType}
            onChange={(e) => setAlignType(e.target.value as AlignmentType)}
            style={{ background: '#0B1120', color: '#fff', border: '1px solid #334155', borderRadius: '6px', padding: '8px 12px' }}
          >
            <option value="global">Needleman–Wunsch (Global)</option>
            <option value="local">Smith–Waterman (Local)</option>
          </select>
        </div>

        {seqType === 'rna' && (
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              onClick={handleConvertToU}
              style={{ background: '#334155', color: '#38BDF8', border: '1px solid #475569', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
              title="Replace all Thymine (T) with Uracil (U)"
            >
              Convert T → U for RNA
            </button>
          </div>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
          <button
            onClick={() => handleTypeChange(seqType)}
            style={{ background: '#0284C7', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Load Sample
          </button>
          <button
            onClick={handleSwap}
            style={{ background: '#334155', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}
          >
            ⇄ Swap Sequences
          </button>
        </div>
      </div>

      {/* Dual Input Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <strong>Sequence 1 ({parsed1.header || 'Unnamed'})</strong>
            <span style={{ fontSize: '12px', color: '#94A3B8' }}>
              {val1.cleaned.length} {seqType === 'protein' ? 'aa' : 'nt'}
            </span>
          </div>
          <textarea
            rows={5}
            value={input1}
            onChange={(e) => setInput1(e.target.value)}
            placeholder="Paste sequence 1..."
            style={{ width: '100%', background: '#0B1120', color: '#F8FAFC', border: '1px solid #334155', borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '13px', boxSizing: 'border-box' }}
          />
          {!val1.isValid && <small style={{ color: '#EF4444' }}>Invalid characters found in Sequence 1.</small>}
        </div>

        <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '12px', padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <strong>Sequence 2 ({parsed2.header || 'Unnamed'})</strong>
            <span style={{ fontSize: '12px', color: '#94A3B8' }}>
              {val2.cleaned.length} {seqType === 'protein' ? 'aa' : 'nt'}
            </span>
          </div>
          <textarea
            rows={5}
            value={input2}
            onChange={(e) => setInput2(e.target.value)}
            placeholder="Paste sequence 2..."
            style={{ width: '100%', background: '#0B1120', color: '#F8FAFC', border: '1px solid #334155', borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '13px', boxSizing: 'border-box' }}
          />
          {!val2.isValid && <small style={{ color: '#EF4444' }}>Invalid characters found in Sequence 2.</small>}
        </div>
      </div>

      {/* Results Workspace */}
      {alignmentResult && (
        <div>
          <div style={{ display: 'flex', borderBottom: '1px solid #1E293B', marginBottom: '20px', overflowX: 'auto' }}>
            {(['overview', 'alignment', 'statistics', 'dotmatrix', 'differences'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 20px',
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab ? '2px solid #38BDF8' : '2px solid transparent',
                  color: activeTab === tab ? '#38BDF8' : '#94A3B8',
                  textTransform: 'capitalize',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Alignment Score</span>
                <h2 style={{ margin: '8px 0 0', color: '#38BDF8' }}>{alignmentResult.score}</h2>
              </div>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Identity Percentage</span>
                <h2 style={{ margin: '8px 0 0', color: '#34D399' }}>{alignmentResult.identityPercent}%</h2>
              </div>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Total Gaps</span>
                <h2 style={{ margin: '8px 0 0', color: '#F472B6' }}>{alignmentResult.gaps}</h2>
              </div>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Alignment Length</span>
                <h2 style={{ margin: '8px 0 0', color: '#FB923C' }}>{alignmentResult.alignmentLength}</h2>
              </div>
            </div>
          )}

          {/* TAB 2: ALIGNMENT */}
          {activeTab === 'alignment' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0 }}>Pairwise Alignment Layout</h3>
                <button
                  onClick={() => downloadFile(`>Seq1_Aligned\n${alignmentResult.alignedSeq1}\n>Seq2_Aligned\n${alignmentResult.alignedSeq2}`, 'alignment.fasta', 'text/plain')}
                  style={{ background: '#1E293B', color: '#38BDF8', border: '1px solid #334155', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  Download Alignment FASTA
                </button>
              </div>
              <div style={{ background: '#0B1120', borderRadius: '8px', padding: '16px', overflowX: 'auto', width: '100%', boxSizing: 'border-box' }}>
                <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '14px', whiteSpace: 'pre', wordBreak: 'normal', overflowX: 'visible', lineHeight: '1.8', color: '#F8FAFC' }}>
                  {`Seq 1: ${alignmentResult.alignedSeq1}\n       ${generateIndicator(alignmentResult.alignedSeq1, alignmentResult.alignedSeq2)}\nSeq 2: ${alignmentResult.alignedSeq2}`}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: STATISTICS */}
          {activeTab === 'statistics' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Detailed Comparison Metrics</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2.2' }}>
                <li><strong>Algorithm:</strong> {alignType === 'global' ? 'Needleman–Wunsch (Global)' : 'Smith–Waterman (Local)'}</li>
                <li><strong>Exact Matches:</strong> {alignmentResult.matches}</li>
                <li><strong>Mismatches:</strong> {alignmentResult.mismatches}</li>
                <li><strong>Gaps:</strong> {alignmentResult.gaps}</li>
                <li><strong>Identity:</strong> {alignmentResult.identityPercent}%</li>
              </ul>
              <button
                onClick={() => {
                  const csv = `Metric,Value\nScore,${alignmentResult.score}\nMatches,${alignmentResult.matches}\nMismatches,${alignmentResult.mismatches}\nGaps,${alignmentResult.gaps}\nIdentity,${alignmentResult.identityPercent}%\n`;
                  downloadFile(csv, 'alignment_statistics.csv', 'text/csv');
                }}
                style={{ marginTop: '16px', background: '#0284C7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}
              >
                Download Statistics CSV
              </button>
            </div>
          )}

          {/* TAB 4: DOT MATRIX */}
          {activeTab === 'dotmatrix' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94A3B8' }}>Window Size: {windowSize}</label>
                  <input type="range" min={1} max={10} value={windowSize} onChange={(e) => setWindowSize(Number(e.target.value))} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94A3B8' }}>Threshold (%): {threshold}</label>
                  <input type="range" min={50} max={100} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
                </div>
              </div>
              <div style={{ width: '100%', height: '300px', background: '#0B1120', borderRadius: '8px', position: 'relative', overflow: 'hidden', border: '1px solid #334155' }}>
                <svg width="100%" height="100%" viewBox={`0 0 ${val1.cleaned.length || 1} ${val2.cleaned.length || 1}`} preserveAspectRatio="none">
                  {dotMatrixPoints.map((pt, idx) => (
                    <circle key={idx} cx={pt.x} cy={pt.y} r={0.8} fill="#38BDF8" />
                  ))}
                </svg>
              </div>
            </div>
          )}

          {/* TAB 5: DIFFERENCES */}
          {activeTab === 'differences' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ margin: 0 }}>Mutation & Difference Table</h3>
                <button
                  onClick={handleDownloadDifferencesCSV}
                  style={{ background: '#0284C7', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  📥 Download Differences CSV
                </button>
              </div>

              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', border: '1px solid #1E293B', borderRadius: '8px' }}>
                {alignmentResult.differences.filter((d) => d.type !== 'match').length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>
                    No sequence differences detected.
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', whiteSpace: 'nowrap' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #334155', color: '#94A3B8', background: '#0B1120' }}>
                        <th style={{ padding: '10px 12px', position: 'sticky', left: 0, background: '#0B1120', zIndex: 2, boxShadow: '2px 0 5px rgba(0,0,0,0.3)' }}>Alignment Pos</th>
                        <th style={{ padding: '10px 12px' }}>Seq 1 Pos</th>
                        <th style={{ padding: '10px 12px' }}>Seq 2 Pos</th>
                        <th style={{ padding: '10px 12px' }}>Seq 1 Residue</th>
                        <th style={{ padding: '10px 12px' }}>Seq 2 Residue</th>
                        <th style={{ padding: '10px 12px' }}>Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alignmentResult.differences.filter((d) => d.type !== 'match').map((diff, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #1E293B' }}>
                          <td style={{ padding: '10px 12px', position: 'sticky', left: 0, background: '#0F172A', zIndex: 1, boxShadow: '2px 0 5px rgba(0,0,0,0.3)' }}>{diff.position}</td>
                          <td style={{ padding: '10px 12px' }}>{diff.seq1Pos ?? '-'}</td>
                          <td style={{ padding: '10px 12px' }}>{diff.seq2Pos ?? '-'}</td>
                          <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{diff.res1}</td>
                          <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{diff.res2}</td>
                          <td style={{ padding: '10px 12px', textTransform: 'capitalize', color: diff.type === 'substitution' ? '#F59E0B' : '#EF4444' }}>{diff.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
            
