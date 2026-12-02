// src/components/ProteinAnalyzer.tsx
import React, { useState, useMemo } from 'react';
import {
  validateProteinSequence,
  calculateMolecularWeight,
  calculateIsoelectricPoint,
  calculateGRAVY,
  calculateAliphaticIndex,
  calculateExtinctionCoefficients,
  calculateHydropathyProfile,
  STANDARD_AA,
  KYTE_DOOLITTLE,
} from '../utils/proteinCalculator';

interface ProteinAnalyzerProps {
  onBack: () => void;
}

const SAMPLE_SEQUENCE = `>sp|P01308|INS_HUMAN Insulin precursor
MALWMRLLPLLALLALWGPGPGAAFVNQHLCGSHLVEALYLVCGERGFFYTPKTRREAED
LQVGQVELGGGPGAGSLQPLALEGSLQKRGIVEQCCTSICSLYQLENYCN`;

export const ProteinAnalyzer: React.FC<ProteinAnalyzerProps> = ({ onBack }) => {
  const [inputSequence, setInputSequence] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'composition' | 'properties' | 'hydropathy' | 'tools'>('overview');
  const [windowSize, setWindowSize] = useState<number>(9);
  
  // Sequence tool states
  const [subPosition, setSubPosition] = useState<number>(1);
  const [subResidue, setSubResidue] = useState<string>('A');

  const validation = useMemo(() => validateProteinSequence(inputSequence), [inputSequence]);
  const seq = validation.cleanedSequence;
  const hasAmbiguous = validation.ambiguousCount > 0;

  // Property calculations
  const mw = useMemo(() => calculateMolecularWeight(seq, hasAmbiguous), [seq, hasAmbiguous]);
  const pI = useMemo(() => calculateIsoelectricPoint(seq, hasAmbiguous), [seq, hasAmbiguous]);
  const gravy = useMemo(() => calculateGRAVY(seq), [seq]);
  const aliphaticIndex = useMemo(() => calculateAliphaticIndex(seq), [seq]);
  const extinction = useMemo(() => calculateExtinctionCoefficients(seq), [seq]);
  const hydropathyData = useMemo(() => calculateHydropathyProfile(seq, windowSize), [seq, windowSize]);

  // Composition table
  const composition = useMemo(() => {
    if (!seq) return [];
    const counts: Record<string, number> = {};
    for (const char of seq) {
      counts[char] = (counts[char] || 0) + 1;
    }

    return Object.entries(counts)
      .map(([aa, count]) => ({
        aa,
        count,
        percent: ((count / seq.length) * 100).toFixed(2),
        isStandard: STANDARD_AA.has(aa),
      }))
      .sort((a, b) => b.count - a.count);
  }, [seq]);

  // Classification summary
  const classification = useMemo(() => {
    if (!seq) return null;
    const groups = {
      aliphatic: ['A', 'V', 'I', 'L', 'M'],
      aromatic: ['F', 'W', 'Y'],
      polarUncharged: ['S', 'T', 'N', 'Q'],
      positive: ['K', 'R', 'H'],
      negative: ['D', 'E'],
      special: ['G', 'P', 'C'],
    };

    const countGroup = (arr: string[]) => arr.reduce((acc, cur) => acc + (seq.match(new RegExp(cur, 'g')) || []).length, 0);

    return {
      aliphatic: countGroup(groups.aliphatic),
      aromatic: countGroup(groups.aromatic),
      polarUncharged: countGroup(groups.polarUncharged),
      positive: countGroup(groups.positive),
      negative: countGroup(groups.negative),
      special: countGroup(groups.special),
    };
  }, [seq]);

  // File operations
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setInputSequence((event.target?.result as string) || '');
      };
      reader.readAsText(file);
    }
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

  const exportJSON = () => {
    const report = {
      sequenceLength: seq.length,
      molecularWeight: mw,
      isoelectricPoint: pI,
      gravyScore: gravy,
      aliphaticIndex,
      extinctionCoefficients: extinction,
      composition,
      classification,
    };
    downloadFile(JSON.stringify(report, null, 2), 'biolab_protein_analysis.json', 'application/json');
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', color: '#F1F5F9' }}>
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
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#38BDF8' }}>Protein Sequence Analyzer</h1>
          <p style={{ margin: '4px 0 0', color: '#94A3B8' }}>
            Explore protein composition, physicochemical properties, and sequence characteristics.
          </p>
        </div>
      </div>

      {/* Input Workspace */}
      <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <textarea
          rows={6}
          value={inputSequence}
          onChange={(e) => setInputSequence(e.target.value)}
          placeholder="Paste protein sequence (plain sequence or FASTA format with >header)..."
          style={{
            width: '100%',
            background: '#0B1120',
            color: '#F8FAFC',
            border: '1px solid #334155',
            borderRadius: '8px',
            padding: '12px',
            fontFamily: 'monospace',
            fontSize: '14px',
            boxSizing: 'border-box',
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px', alignItems: 'center' }}>
          <button
            onClick={() => setInputSequence(SAMPLE_SEQUENCE)}
            style={{ background: '#0284C7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Load Sample (Human Insulin)
          </button>
          <label style={{ background: '#334155', color: '#fff', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>
            Upload FASTA / FAA
            <input type="file" accept=".fasta,.faa,.txt" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
          <button
            onClick={() => setInputSequence('')}
            style={{ background: '#EF4444', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Clear
          </button>

          <span style={{ marginLeft: 'auto', color: '#94A3B8', fontSize: '14px' }}>
            Length: <strong>{seq.length}</strong> aa
          </span>
        </div>

        {/* Validation Errors & Ambiguity warnings */}
        {!validation.isValid && validation.invalidSymbols.length > 0 && (
          <div style={{ marginTop: '14px', padding: '10px 14px', background: '#7F1D1D40', border: '1px solid #EF4444', borderRadius: '6px', color: '#FCA5A5' }}>
            <strong>Invalid Residues Detected: </strong>
            {validation.invalidSymbols.map((item, i) => (
              <span key={i} style={{ marginRight: '8px' }}>
                '{item.symbol}' at position {item.position}
              </span>
            ))}
          </div>
        )}

        {hasAmbiguous && (
          <div style={{ marginTop: '14px', padding: '10px 14px', background: '#78350F40', border: '1px solid #F59E0B', borderRadius: '6px', color: '#FCD34D' }}>
            <strong>Ambiguous Residues Present:</strong> Calculations like exact molecular weight and pI will be constrained.
          </div>
        )}
      </div>

      {/* Tabs */}
      {validation.isValid && (
        <div>
          <div style={{ display: 'flex', borderBottom: '1px solid #1E293B', marginBottom: '20px' }}>
            {(['overview', 'composition', 'properties', 'hydropathy', 'tools'] as const).map((tab) => (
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
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Sequence Length</span>
                <h2 style={{ margin: '8px 0 0', color: '#38BDF8' }}>{seq.length} aa</h2>
              </div>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Molecular Weight</span>
                <h2 style={{ margin: '8px 0 0', color: '#34D399' }}>
                  {mw.mwDa !== null ? `${mw.mwDa.toLocaleString()} Da` : 'N/A'}
                </h2>
                <small style={{ color: '#64748B' }}>{mw.mwKDa ? `${mw.mwKDa} kDa` : mw.limitation}</small>
              </div>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>Theoretical Isoelectric Point (pI)</span>
                <h2 style={{ margin: '8px 0 0', color: '#F472B6' }}>{pI.pI !== null ? pI.pI : 'N/A'}</h2>
                <small style={{ color: '#64748B' }}>{pI.limitation || 'Bjellqvist pKa scale'}</small>
              </div>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '16px' }}>
                <span style={{ color: '#94A3B8', fontSize: '13px' }}>GRAVY (Hydropathicity)</span>
                <h2 style={{ margin: '8px 0 0', color: gravy.score && gravy.score > 0 ? '#FB923C' : '#60A5FA' }}>
                  {gravy.score !== null ? gravy.score : 'N/A'}
                </h2>
                <small style={{ color: '#64748B' }}>{gravy.score && gravy.score > 0 ? 'Net Hydrophobic' : 'Net Hydrophilic'}</small>
              </div>
            </div>
          )}

          {/* TAB 2: COMPOSITION */}
          {activeTab === 'composition' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0 }}>Residue Frequency Table</h3>
                <button
                  onClick={() => {
                    const csv = 'Residue,Count,Percentage\n' + composition.map((c) => `${c.aa},${c.count},${c.percent}%`).join('\n');
                    downloadFile(csv, 'protein_composition.csv', 'text/csv');
                  }}
                  style={{ background: '#1E293B', color: '#38BDF8', border: '1px solid #334155', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  Download Composition CSV
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #334155', color: '#94A3B8' }}>
                      <th style={{ padding: '8px' }}>Amino Acid</th>
                      <th style={{ padding: '8px' }}>Count</th>
                      <th style={{ padding: '8px' }}>Frequency</th>
                      <th style={{ padding: '8px' }}>Distribution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {composition.map((row) => (
                      <tr key={row.aa} style={{ borderBottom: '1px solid #1E293B' }}>
                        <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 'bold' }}>{row.aa}</td>
                        <td style={{ padding: '8px' }}>{row.count}</td>
                        <td style={{ padding: '8px' }}>{row.percent}%</td>
                        <td style={{ padding: '8px', width: '40%' }}>
                          <div style={{ background: '#1E293B', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                            <div style={{ background: '#38BDF8', height: '100%', width: `${row.percent}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: PROPERTIES */}
          {activeTab === 'properties' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
                <h3 style={{ margin: '0 0 12px', color: '#38BDF8' }}>Chemical Properties</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2' }}>
                  <li><strong>Aliphatic Index:</strong> {aliphaticIndex}</li>
                  <li>
                    <strong>Molar Extinction (280nm, Reduced):</strong> {extinction.reduced} M⁻¹ cm⁻¹
                  </li>
                  <li>
                    <strong>Molar Extinction (280nm, Oxidized/Cystine):</strong> {extinction.oxidized} M⁻¹ cm⁻¹
                  </li>
                </ul>
              </div>

              <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
                <h3 style={{ margin: '0 0 12px', color: '#38BDF8' }}>Export Analysis Data</h3>
                <button
                  onClick={exportJSON}
                  style={{ background: '#0284C7', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', width: '100%' }}
                >
                  Export Full Properties Report (.json)
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: HYDROPATHY */}
          {activeTab === 'hydropathy' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ margin: 0 }}>Kyte-Doolittle Hydropathy Profile</h3>
                <div>
                  <label style={{ fontSize: '14px', color: '#94A3B8', marginRight: '8px' }}>Window Size:</label>
                  <select
                    value={windowSize}
                    onChange={(e) => setWindowSize(Number(e.target.value))}
                    style={{ background: '#0B1120', color: '#fff', border: '1px solid #334155', borderRadius: '4px', padding: '4px 8px' }}
                  >
                    {[5, 7, 9, 11, 15, 19, 21].map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Responsive SVG Hydropathy Plot */}
              <div style={{ width: '100%', height: '240px', background: '#0B1120', borderRadius: '8px', position: 'relative', overflow: 'hidden' }}>
                <svg width="100%" height="100%" viewBox="0 0 800 240" preserveAspectRatio="none">
                  <line x1="0" y1="120" x2="800" y2="120" stroke="#475569" strokeDasharray="4" />
                  <polyline
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2"
                    points={hydropathyData
                      .map((d, idx) => {
                        const x = (idx / (hydropathyData.length - 1 || 1)) * 780 + 10;
                        const y = 120 - (d.score / 4.5) * 100;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                <span>N-Terminus (1)</span>
                <span>Values &gt; 0 = Hydrophobic | Values &lt; 0 = Hydrophilic</span>
                <span>C-Terminus ({seq.length})</span>
              </div>
            </div>
          )}

          {/* TAB 5: SEQUENCE TOOLS */}
          {activeTab === 'tools' && (
            <div style={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: '8px', padding: '20px' }}>
              <h3 style={{ margin: '0 0 16px' }}>In Silico Sequence Operations</h3>
              
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 8px', color: '#38BDF8' }}>In Silico Point Mutation Comparator</h4>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <label>Pos (1-{seq.length}):</label>
                  <input
                    type="number"
                    min={1}
                    max={seq.length}
                    value={subPosition}
                    onChange={(e) => setSubPosition(Number(e.target.value))}
                    style={{ background: '#0B1120', color: '#fff', border: '1px solid #334155', padding: '6px', borderRadius: '4px', width: '80px' }}
                  />
                  <label>Target Residue:</label>
                  <select
                    value={subResidue}
                    onChange={(e) => setSubResidue(e.target.value)}
                    style={{ background: '#0B1120', color: '#fff', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}
                  >
                    {Array.from(STANDARD_AA).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginTop: '12px', padding: '10px', background: '#0B1120', borderRadius: '6px', fontFamily: 'monospace' }}>
                  Mutation: {seq[subPosition - 1] || '-'}{subPosition}{subResidue}
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 8px', color: '#38BDF8' }}>Sequence Transformations</h4>
                <button
                  onClick={() => {
                    const reversed = seq.split('').reverse().join('');
                    downloadFile(`>reversed_sequence\n${reversed}`, 'reversed_protein.fasta', 'text/plain');
                  }}
                  style={{ background: '#1E293B', color: '#fff', border: '1px solid #334155', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  Download Reversed Sequence (FASTA)
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
                    
