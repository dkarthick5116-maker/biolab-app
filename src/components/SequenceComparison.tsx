import React, { useMemo, useState } from "react";

type AlignmentAlgorithm = "global" | "local";
type SequenceType = "dna" | "protein";
type DifferenceType = "Substitution" | "Insertion" | "Deletion";
type ComparisonTab = "overview" | "alignment" | "statistics" | "differences";

interface ParsedSequence {
  name: string;
  sequence: string;
}

interface ScoringParams {
  match: number;
  mismatch: number;
  gap: number;
  matrix?: "BLOSUM62";
}

interface SequenceDifference {
  alignmentColumn: number;
  seq1Pos: number | null;
  seq2Pos: number | null;
  seq1Base: string;
  seq2Base: string;
  type: DifferenceType;
}

interface AlignmentResult {
  algorithm: AlignmentAlgorithm;
  sequenceType: SequenceType;
  seq1Name: string;
  seq2Name: string;
  alignedSeq1: string;
  alignedSeq2: string;
  matchLine: string;
  seq1Start: number;
  seq1End: number;
  seq2Start: number;
  seq2End: number;
  alignmentLength: number;
  matches: number;
  mismatches: number;
  gaps: number;
  identityPercent: number;
  score: number;
  scoring: ScoringParams;
  differences: SequenceDifference[];
}

const AA_ORDER = "ARNDCQEGHILKMFPSTWYV";
const BLOSUM62_ROWS: number[][] = [
  [4, -1, -2, -2, 0, -1, -1, 0, -2, -1, -1, -1, -1, -2, -1, 1, 0, -3, -2, 0],
  [-1, 5, 0, -2, -3, 1, 0, -2, 0, -3, -2, 2, -1, -3, -2, -1, -1, -3, -2, -3],
  [-2, 0, 6, 1, -3, 0, 0, 0, 1, -3, -3, 0, -2, -3, -2, 1, 0, -4, -2, -3],
  [-2, -2, 1, 6, -3, 0, 2, -1, -1, -3, -4, -1, -3, -3, -1, 0, -1, -4, -3, -3],
  [0, -3, -3, -3, 9, -3, -4, -3, -3, -1, -1, -3, -1, -2, -3, -1, -1, -2, -2, -1],
  [-1, 1, 0, 0, -3, 5, 2, -2, 0, -3, -2, 1, 0, -3, -1, 0, -1, -2, -1, -2],
  [-1, 0, 0, 2, -4, 2, 5, -2, 0, -3, -3, 1, -2, -3, -1, 0, -1, -3, -2, -2],
  [0, -2, 0, -1, -3, -2, -2, 6, -2, -4, -4, -2, -3, -3, -2, 0, -2, -2, -3, -3],
  [-2, 0, 1, -1, -3, 0, 0, -2, 8, -3, -3, -1, -2, -1, -2, -1, -2, -2, 2, -3],
  [-1, -3, -3, -3, -1, -3, -3, -4, -3, 4, 2, -3, 1, 0, -3, -2, -1, -3, -1, 3],
  [-1, -2, -3, -4, -1, -2, -3, -4, -3, 2, 4, -2, 2, 0, -3, -2, -1, -2, -1, 1],
  [-1, 2, 0, -1, -3, 1, 1, -2, -1, -3, -2, 5, -1, -3, -1, 0, -1, -3, -2, -2],
  [-1, -1, -2, -3, -1, 0, -2, -3, -2, 1, 2, -1, 5, 0, -2, -1, -1, -1, -1, 1],
  [-2, -3, -3, -3, -2, -3, -3, -3, -1, 0, 0, -3, 0, 6, -4, -2, -2, 1, 3, -1],
  [-1, -2, -2, -1, -3, -1, -1, -2, -2, -3, -3, -1, -2, -4, 7, -1, -1, -4, -3, -2],
  [1, -1, 1, 0, -1, 0, 0, 0, -1, -2, -2, 0, -1, -2, -1, 4, 1, -3, -2, -2],
  [0, -1, 0, -1, -1, -1, -1, -2, -2, -1, -1, -1, -1, -2, -1, 1, 5, -2, -2, 0],
  [-3, -3, -4, -4, -2, -2, -3, -2, -2, -3, -2, -3, -1, 1, -4, -3, -2, 11, 2, -3],
  [-2, -2, -2, -3, -2, -1, -2, -3, 2, -1, -1, -2, -1, 3, -3, -2, -2, 2, 7, -1],
  [0, -3, -3, -3, -1, -2, -2, -3, -3, 3, 1, -2, 1, -1, -2, -2, 0, -3, -1, 4],
];

function getBlosum62Score(a: string, b: string): number {
  const i = AA_ORDER.indexOf(a);
  const j = AA_ORDER.indexOf(b);
  if (i === -1 || j === -1) return a === b ? 1 : -1;
  return BLOSUM62_ROWS[i][j];
}

function parseFastaInput(raw: string, fallbackName: string): ParsedSequence {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return { name: fallbackName, sequence: "" };

  let name = fallbackName;
  let seqLines = lines;

  if (lines[0].startsWith(">")) {
    const header = lines[0].slice(1).trim();
    if (header) name = header;
    seqLines = lines.slice(1);
  }

  const sequence = seqLines.join("").replace(/\s+/g, "").toUpperCase();
  return { name, sequence };
}

function detectSequenceType(seq1: string, seq2: string): SequenceType {
  const combined = `${seq1}${seq2}`;
  if (!combined) return "dna";
  return /^[ACGTUN]+$/.test(combined) ? "dna" : "protein";
}

function scorePair(
  a: string,
  b: string,
  sequenceType: SequenceType,
  scoring: ScoringParams
): number {
  if (sequenceType === "protein") return getBlosum62Score(a, b);
  return a === b ? scoring.match : scoring.mismatch;
}

function runSequenceAlignment(
  rawSeq1: string,
  rawSeq2: string,
  algorithm: AlignmentAlgorithm
): AlignmentResult {
  const parsed1 = parseFastaInput(rawSeq1, "Sequence_1");
  const parsed2 = parseFastaInput(rawSeq2, "Sequence_2");
  const s1 = parsed1.sequence;
  const s2 = parsed2.sequence;

  const sequenceType = detectSequenceType(s1, s2);
  const scoring: ScoringParams =
    sequenceType === "protein"
      ? { match: 0, mismatch: 0, gap: -4, matrix: "BLOSUM62" }
      : { match: 2, mismatch: -1, gap: -2 };

  const m = s1.length;
  const n = s2.length;
  const gap = scoring.gap;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  const trace: Uint8Array[] = Array.from({ length: m + 1 }, () =>
    new Uint8Array(n + 1)
  );

  let bestScore = 0;
  let bestI = m;
  let bestJ = n;

  if (algorithm === "global") {
    for (let i = 1; i <= m; i++) {
      dp[i][0] = i * gap;
      trace[i][0] = 2;
    }
    for (let j = 1; j <= n; j++) {
      dp[0][j] = j * gap;
      trace[0][j] = 3;
    }
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const diag =
        dp[i - 1][j - 1] + scorePair(s1[i - 1], s2[j - 1], sequenceType, scoring);
      const up = dp[i - 1][j] + gap;
      const left = dp[i][j - 1] + gap;

      if (algorithm === "local") {
        const maxVal = Math.max(0, diag, up, left);
        dp[i][j] = maxVal;
        if (maxVal === 0) trace[i][j] = 0;
        else if (maxVal === diag) trace[i][j] = 1;
        else if (maxVal === up) trace[i][j] = 2;
        else trace[i][j] = 3;

        if (maxVal > bestScore) {
          bestScore = maxVal;
          bestI = i;
          bestJ = j;
        }
      } else {
        const maxVal = Math.max(diag, up, left);
        dp[i][j] = maxVal;
        if (maxVal === diag) trace[i][j] = 1;
        else if (maxVal === up) trace[i][j] = 2;
        else trace[i][j] = 3;
      }
    }
  }

  let i = algorithm === "local" ? bestI : m;
  let j = algorithm === "local" ? bestJ : n;
  const finalScore = algorithm === "local" ? bestScore : dp[m][n];
  const end1 = i;
  const end2 = j;

  const aligned1: string[] = [];
  const aligned2: string[] = [];

  while (
    algorithm === "local" ? i > 0 && j > 0 && dp[i][j] > 0 : i > 0 || j > 0
  ) {
    const dir = trace[i][j];
    if (dir === 1) {
      aligned1.push(s1[i - 1]);
      aligned2.push(s2[j - 1]);
      i--;
      j--;
    } else if (dir === 2) {
      aligned1.push(s1[i - 1]);
      aligned2.push("-");
      i--;
    } else if (dir === 3) {
      aligned1.push("-");
      aligned2.push(s2[j - 1]);
      j--;
    } else {
      break;
    }
  }

  aligned1.reverse();
  aligned2.reverse();

  const alignedSeq1 = aligned1.join("");
  const alignedSeq2 = aligned2.join("");
  const alignmentLength = aligned1.length;

  const seq1Start = alignmentLength > 0 ? i + 1 : 0;
  const seq1End = alignmentLength > 0 ? end1 : 0;
  const seq2Start = alignmentLength > 0 ? j + 1 : 0;
  const seq2End = alignmentLength > 0 ? end2 : 0;

  let matches = 0;
  let mismatches = 0;
  let gaps = 0;
  let pos1 = i;
  let pos2 = j;

  const matchChars: string[] = [];
  const differences: SequenceDifference[] = [];

  for (let col = 0; col < alignmentLength; col++) {
    const b1 = aligned1[col];
    const b2 = aligned2[col];
    const currentPos1 = b1 !== "-" ? ++pos1 : null;
    const currentPos2 = b2 !== "-" ? ++pos2 : null;

    if (b1 === b2) {
      matches++;
      matchChars.push("|");
    } else if (b1 === "-") {
      gaps++;
      matchChars.push(" ");
      differences.push({
        alignmentColumn: col + 1,
        seq1Pos: null,
        seq2Pos: currentPos2,
        seq1Base: "-",
        seq2Base: b2,
        type: "Insertion",
      });
    } else if (b2 === "-") {
      gaps++;
      matchChars.push(" ");
      differences.push({
        alignmentColumn: col + 1,
        seq1Pos: currentPos1,
        seq2Pos: null,
        seq1Base: b1,
        seq2Base: "-",
        type: "Deletion",
      });
    } else {
      mismatches++;
      matchChars.push(".");
      differences.push({
        alignmentColumn: col + 1,
        seq1Pos: currentPos1,
        seq2Pos: currentPos2,
        seq1Base: b1,
        seq2Base: b2,
        type: "Substitution",
      });
    }
  }

  const identityPercent =
    alignmentLength > 0 ? (matches / alignmentLength) * 100 : 0;

  return {
    algorithm,
    sequenceType,
    seq1Name: parsed1.name,
    seq2Name: parsed2.name,
    alignedSeq1,
    alignedSeq2,
    matchLine: matchChars.join(""),
    seq1Start,
    seq1End,
    seq2Start,
    seq2End,
    alignmentLength,
    matches,
    mismatches,
    gaps,
    identityPercent,
    score: finalScore,
    scoring,
    differences,
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function sanitizeFilenamePart(value: string, fallback: string): string {
  const cleaned = (value || "")
    .trim()
    .replace(/^>+/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  return cleaned || fallback;
}

function buildSessionStamp(): string {
  const iso = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${iso}_${suffix}`;
}

function getAlgorithmMeta(algorithm: AlignmentAlgorithm) {
  return algorithm === "local"
    ? { label: "Smith-Waterman (Local)", slug: "smith-waterman-local" }
    : { label: "Needleman-Wunsch (Global)", slug: "needleman-wunsch-global" };
}

function formatScoring(scoring: ScoringParams): string {
  if (scoring.matrix) return `Matrix=${scoring.matrix}; Gap=${scoring.gap}`;
  return `Match=${scoring.match}; Mismatch=${scoring.mismatch}; Gap=${scoring.gap}`;
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportDifferencesCsv(result: AlignmentResult): void {
  const algo = getAlgorithmMeta(result.algorithm);
  const rows: (string | number | null | undefined)[][] = [
    ["# BioLab 2.0 Difference Report"],
    ["# Algorithm", algo.label],
    ["# Sequence 1", result.seq1Name],
    ["# Sequence 2", result.seq2Name],
    ["# Sequence 1 Aligned Range", `${result.seq1Start}-${result.seq1End}`],
    ["# Sequence 2 Aligned Range", `${result.seq2Start}-${result.seq2End}`],
    ["# Scoring Parameters", formatScoring(result.scoring)],
    ["# Exact Matches", result.matches],
    ["# Mismatches", result.mismatches],
    ["# Gaps", result.gaps],
    ["# Identity (%)", Number(result.identityPercent.toFixed(2))],
    [
      "Difference Number",
      "Alignment Column",
      "Sequence 1 Pos",
      "Sequence 2 Pos",
      "Sequence 1 Base",
      "Sequence 2 Base",
      "Type",
    ],
    ...result.differences.map((d, idx) => [
      idx + 1,
      d.alignmentColumn,
      d.seq1Pos ?? "",
      d.seq2Pos ?? "",
      d.seq1Base,
      d.seq2Base,
      d.type,
    ]),
  ];

  const csv = rows.map((r) => r.map(escapeCsvCell).join(",")).join("\r\n");
  const s1 = sanitizeFilenamePart(result.seq1Name, "Seq1");
  const s2 = sanitizeFilenamePart(result.seq2Name, "Seq2");
  const filename = `biolab_differences_${algo.slug}_${s1}_vs_${s2}_${buildSessionStamp()}.csv`;
  downloadFile(csv, filename, "text/csv;charset=utf-8");
}

function exportStatisticsCsv(result: AlignmentResult): void {
  const algo = getAlgorithmMeta(result.algorithm);
  const rows: (string | number)[][] = [
    ["# BioLab 2.0 Alignment Statistics"],
    ["Metric", "Value"],
    ["Algorithm", algo.label],
    ["Sequence Type", result.sequenceType.toUpperCase()],
    ["Sequence 1", result.seq1Name],
    ["Sequence 2", result.seq2Name],
    ["Sequence 1 Range", `${result.seq1Start}-${result.seq1End}`],
    ["Sequence 2 Range", `${result.seq2Start}-${result.seq2End}`],
    ["Scoring Parameters", formatScoring(result.scoring)],
    ["Alignment Score", result.score],
    ["Alignment Length", result.alignmentLength],
    ["Exact Matches", result.matches],
    ["Mismatches", result.mismatches],
    ["Gaps", result.gaps],
    ["Identity (%)", Number(result.identityPercent.toFixed(2))],
    ["Total Differences", result.differences.length],
  ];

  const csv = rows.map((r) => r.map(escapeCsvCell).join(",")).join("\r\n");
  const s1 = sanitizeFilenamePart(result.seq1Name, "Seq1");
  const s2 = sanitizeFilenamePart(result.seq2Name, "Seq2");
  const filename = `biolab_statistics_${algo.slug}_${s1}_vs_${s2}_${buildSessionStamp()}.csv`;
  downloadFile(csv, filename, "text/csv;charset=utf-8");
}

function exportAlignmentFasta(result: AlignmentResult): void {
  const algo = getAlgorithmMeta(result.algorithm);
  const fasta = [
    `>${result.seq1Name} | ${algo.label} | ${result.seq1Start}-${result.seq1End}`,
    result.alignedSeq1,
    `>${result.seq2Name} | ${algo.label} | ${result.seq2Start}-${result.seq2End}`,
    result.alignedSeq2,
  ].join("\r\n");
  const s1 = sanitizeFilenamePart(result.seq1Name, "Seq1");
  const s2 = sanitizeFilenamePart(result.seq2Name, "Seq2");
  const filename = `biolab_alignment_${algo.slug}_${s1}_vs_${s2}_${buildSessionStamp()}.fasta`;
  downloadFile(fasta, filename, "text/plain;charset=utf-8");
}

function exportAlignmentJson(result: AlignmentResult): void {
  const algo = getAlgorithmMeta(result.algorithm);
  const s1 = sanitizeFilenamePart(result.seq1Name, "Seq1");
  const s2 = sanitizeFilenamePart(result.seq2Name, "Seq2");
  const filename = `biolab_comparison_${algo.slug}_${s1}_vs_${s2}_${buildSessionStamp()}.json`;
  downloadFile(
    JSON.stringify(result, null, 2),
    filename,
    "application/json;charset=utf-8"
  );
    }
      const DEFAULT_SEQ_1 = `>Local_Test_Sequence_1
GGGGGGGGATGACCTGATCGTACGGTAAGGGGGGGG`;

const DEFAULT_SEQ_2 = `>Local_Test_Sequence_2
CCCCCCCCATGACCTGATCGTACGGTAACCCCCCCC`;

interface SequenceComparisonProps {
  onBack?: () => void;
}

export const SequenceComparison: React.FC<SequenceComparisonProps> = ({
  onBack,
}) => {
  const [seq1Input, setSeq1Input] = useState<string>(DEFAULT_SEQ_1);
  const [seq2Input, setSeq2Input] = useState<string>(DEFAULT_SEQ_2);
  const [algorithm, setAlgorithm] = useState<AlignmentAlgorithm>("local");
  const [activeTab, setActiveTab] = useState<ComparisonTab>("overview");
  const [alignmentResult, setAlignmentResult] = useState<AlignmentResult | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const parsed1 = useMemo(
    () => parseFastaInput(seq1Input, "Sequence_1"),
    [seq1Input]
  );
  const parsed2 = useMemo(
    () => parseFastaInput(seq2Input, "Sequence_2"),
    [seq2Input]
  );

  const executeAlignment = (
    nextSeq1: string,
    nextSeq2: string,
    nextAlgorithm: AlignmentAlgorithm
  ) => {
    const p1 = parseFastaInput(nextSeq1, "Sequence_1");
    const p2 = parseFastaInput(nextSeq2, "Sequence_2");

    if (!p1.sequence || !p2.sequence) {
      setError("Please enter both Sequence 1 and Sequence 2.");
      setAlignmentResult(null);
      return;
    }

    setError(null);
    setAlignmentResult(runSequenceAlignment(nextSeq1, nextSeq2, nextAlgorithm));
  };

  const handleRunClick = () => {
    executeAlignment(seq1Input, seq2Input, algorithm);
  };

  const handleAlgorithmChange = (nextAlgorithm: AlignmentAlgorithm) => {
    setAlgorithm(nextAlgorithm);
    if (alignmentResult) {
      executeAlignment(seq1Input, seq2Input, nextAlgorithm);
    }
  };

  const handleSeq1Change = (value: string) => {
    setSeq1Input(value);
    setAlignmentResult(null);
  };

  const handleSeq2Change = (value: string) => {
    setSeq2Input(value);
    setAlignmentResult(null);
  };

  const algorithmDisplayName =
    alignmentResult?.algorithm === "local"
      ? "Smith–Waterman (Local)"
      : "Needleman–Wunsch (Global)";

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 text-slate-100">
         {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          &larr; Back
        </button>
      )}
      
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="seq1-input" className="text-sm font-semibold text-white">
              Sequence 1 ({parsed1.name})
            </label>
            <span className="text-xs text-slate-400">
              {parsed1.sequence.length}{" "}
              {alignmentResult?.sequenceType === "protein" ? "aa" : "nt"}
            </span>
          </div>
          <textarea
            id="seq1-input"
            rows={4}
            value={seq1Input}
            onChange={(e) => handleSeq1Change(e.target.value)}
            placeholder=">Sequence_1&#10;ATGACCTG..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="seq2-input" className="text-sm font-semibold text-white">
              Sequence 2 ({parsed2.name})
            </label>
            <span className="text-xs text-slate-400">
              {parsed2.sequence.length}{" "}
              {alignmentResult?.sequenceType === "protein" ? "aa" : "nt"}
            </span>
          </div>
          <textarea
            id="seq2-input"
            rows={4}
            value={seq2Input}
            onChange={(e) => handleSeq2Change(e.target.value)}
            placeholder=">Sequence_2&#10;ATGACCTG..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleAlgorithmChange("global")}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
              algorithm === "global"
                ? "bg-sky-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Needleman–Wunsch (Global)
          </button>
          <button
            type="button"
            onClick={() => handleAlgorithmChange("local")}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
              algorithm === "local"
                ? "bg-sky-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Smith–Waterman (Local)
          </button>
        </div>

        <button
          type="button"
          onClick={handleRunClick}
          className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          Run Alignment
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {alignmentResult && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
            {(
              [
                ["overview", "Overview"],
                ["alignment", "Alignment"],
                ["statistics", "Statistics"],
                ["differences", `Differences (${alignmentResult.differences.length})`],
              ] as [ComparisonTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === key
                    ? "bg-slate-800 text-sky-400"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-xs text-slate-400">Identity</p>
                <p className="mt-1 text-2xl font-bold text-sky-400">
                  {alignmentResult.identityPercent.toFixed(2)}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-xs text-slate-400">Exact Matches</p>
                <p className="mt-1 text-2xl font-bold text-emerald-400">
                  {alignmentResult.matches}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-xs text-slate-400">Mismatches / Gaps</p>
                <p className="mt-1 text-2xl font-bold text-amber-300">
                  {alignmentResult.mismatches} / {alignmentResult.gaps}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-xs text-slate-400">Alignment Score</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {alignmentResult.score}
                </p>
              </div>
            </div>
          )}

          {activeTab === "alignment" && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-white">
                  {algorithmDisplayName} Alignment
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => exportAlignmentFasta(alignmentResult)}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
                  >
                    Download FASTA
                  </button>
                  <button
                    type="button"
                    onClick={() => exportAlignmentJson(alignmentResult)}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
                  >
                    Download JSON
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-200">
                <div>
                  <span className="mr-3 text-slate-500">
                    Seq1 ({alignmentResult.seq1Start}–{alignmentResult.seq1End}):
                  </span>
                  {alignmentResult.alignedSeq1}
                </div>
                <div className="text-sky-400">
                  <span className="mr-3 opacity-0">
                    Seq1 ({alignmentResult.seq1Start}–{alignmentResult.seq1End}):
                  </span>
                  {alignmentResult.matchLine}
                </div>
                <div>
                  <span className="mr-3 text-slate-500">
                    Seq2 ({alignmentResult.seq2Start}–{alignmentResult.seq2End}):
                  </span>
                  {alignmentResult.alignedSeq2}
                </div>
              </div>
            </div>
          )}

          {activeTab === "statistics" && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="mb-4 text-lg font-semibold text-white">
                Detailed Comparison Metrics
              </h3>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="inline font-semibold text-slate-300">Algorithm: </dt>
                  <dd className="inline text-slate-100">{algorithmDisplayName}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-300">Exact Matches: </dt>
                  <dd className="inline text-slate-100">{alignmentResult.matches}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-300">Mismatches: </dt>
                  <dd className="inline text-slate-100">{alignmentResult.mismatches}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-300">Gaps: </dt>
                  <dd className="inline text-slate-100">{alignmentResult.gaps}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-300">Identity: </dt>
                  <dd className="inline text-slate-100">
                    {Number(alignmentResult.identityPercent.toFixed(2))}%
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => exportStatisticsCsv(alignmentResult)}
                className="mt-5 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400"
              >
                Download Statistics CSV
              </button>
            </div>
          )}

          {activeTab === "differences" && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Sequence Differences
                  </h3>
                  <p className="text-xs text-slate-400">
                    Algorithm:{" "}
                    <span className="text-sky-400">{algorithmDisplayName}</span>{" "}
                    &middot; Differences:{" "}
                    <span className="font-medium text-slate-200">
                      {alignmentResult.differences.length}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => exportDifferencesCsv(alignmentResult)}
                  className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400"
                >
                  Download Differences CSV
                </button>
              </div>

              {alignmentResult.differences.length === 0 ? (
                <div
                  role="status"
                  className="flex flex-col items-center justify-center rounded-lg border border-slate-800 bg-slate-950/60 px-6 py-10 text-center"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-slate-100">
                    No differences found – the aligned regions are identical.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {alignmentResult.matches} exact matches &middot;{" "}
                    {Number(alignmentResult.identityPercent.toFixed(2))}% identity (
                    {alignmentResult.seq1Name}: {alignmentResult.seq1Start}–
                    {alignmentResult.seq1End}, {alignmentResult.seq2Name}:{" "}
                    {alignmentResult.seq2Start}–{alignmentResult.seq2End}).
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                    <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th scope="col" className="px-4 py-3">#</th>
                        <th scope="col" className="px-4 py-3">Alignment Col</th>
                        <th scope="col" className="px-4 py-3">Seq 1 Pos</th>
                        <th scope="col" className="px-4 py-3">Seq 2 Pos</th>
                        <th scope="col" className="px-4 py-3">Seq 1 Base</th>
                        <th scope="col" className="px-4 py-3">Seq 2 Base</th>
                        <th scope="col" className="px-4 py-3">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                      {alignmentResult.differences.map((diff, index) => (
                        <tr
                          key={`${diff.alignmentColumn}-${diff.seq1Pos ?? "gap"}-${diff.seq2Pos ?? "gap"}`}
                          className="hover:bg-slate-800/40"
                        >
                          <td className="whitespace-nowrap px-4 py-2.5 text-slate-400">
                            {index + 1}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-slate-200">
                            {diff.alignmentColumn}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-slate-300">
                            {diff.seq1Pos ?? "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-slate-300">
                            {diff.seq2Pos ?? "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-amber-300">
                            {diff.seq1Base}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-rose-300">
                            {diff.seq2Base}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5">
                            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-sky-300">
                              {diff.type}
                            </span>
                          </td>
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
};

export default SequenceComparison;
                              
