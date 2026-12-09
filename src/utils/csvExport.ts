export type AlignmentAlgorithm = "global" | "local";

export type DifferenceType = "Substitution" | "Insertion" | "Deletion";

export interface AlignmentScoring {
  match?: number;
  mismatch?: number;
  gap?: number;
  matrix?: string; // e.g., "BLOSUM62" for protein alignments
}

export interface SequenceDifference {
  alignmentColumn: number;
  seq1Pos: number | null;
  seq2Pos: number | null;
  seq1Base: string;
  seq2Base: string;
  type: DifferenceType;
}

export interface AlignmentResult {
  algorithm: AlignmentAlgorithm;
  seq1Name: string;
  seq2Name: string;
  seq1Start: number;
  seq1End: number;
  seq2Start: number;
  seq2End: number;
  matches: number;
  mismatches: number;
  gaps: number;
  identityPercent: number;
  score: number;
  scoring?: AlignmentScoring;
  differences: SequenceDifference[];
}

/**
 * Escapes a single CSV cell according to RFC 4180.
 * Preserves empty fields for null/undefined values.
 */
function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Sanitizes sequence names for safe cross-platform filenames.
 */
function sanitizeFilenamePart(value: string, fallback: string): string {
  const cleaned = (value || "")
    .trim()
    .replace(/^>+/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);

  return cleaned || fallback;
}

/**
 * Generates a compact, filesystem-safe UTC timestamp + short random suffix
 * to prevent mobile/desktop browsers from reopening cached files.
 */
function buildSessionStamp(): string {
  const now = new Date();
  const iso = now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${iso}_${suffix}`;
}

/**
 * Formats scoring parameters for CSV metadata.
 */
function formatScoringMetadata(scoring?: AlignmentScoring): string {
  if (!scoring) return "Default";
  const parts: string[] = [];
  if (scoring.matrix) parts.push(`Matrix=${scoring.matrix}`);
  if (typeof scoring.match === "number") parts.push(`Match=${scoring.match}`);
  if (typeof scoring.mismatch === "number") parts.push(`Mismatch=${scoring.mismatch}`);
  if (typeof scoring.gap === "number") parts.push(`Gap=${scoring.gap}`);
  return parts.length > 0 ? parts.join("; ") : "Default";
}

/**
 * Triggers a clean UTF-8 CSV download without a UTF-8 BOM (\uFEFF)
 * so Excel, Google Sheets, and mobile viewers never render "ï»¿".
 */
function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Delay revocation slightly so mobile browsers finish reading the blob
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Exports the Differences Report CSV for the currently active alignment result.
 */
export function exportDifferencesCsv(result: AlignmentResult): string {
  const isLocal = result.algorithm === "local";
  const algorithmLabel = isLocal
    ? "Smith-Waterman (Local)"
    : "Needleman-Wunsch (Global)";
  const algorithmSlug = isLocal
    ? "smith-waterman-local"
    : "needleman-wunsch-global";

  const rows: (string | number | null | undefined)[][] = [
    ["# BioLab 2.0 Difference Report"],
    ["# Algorithm", algorithmLabel],
    ["# Sequence 1", result.seq1Name || "Sequence_1"],
    ["# Sequence 2", result.seq2Name || "Sequence_2"],
    ["# Sequence 1 Aligned Range", `${result.seq1Start}-${result.seq1End}`],
    ["# Sequence 2 Aligned Range", `${result.seq2Start}-${result.seq2End}`],
    ["# Scoring Parameters", formatScoringMetadata(result.scoring)],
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
    ...result.differences.map((diff, index) => [
      index + 1,
      diff.alignmentColumn,
      diff.seq1Pos ?? "",
      diff.seq2Pos ?? "",
      diff.seq1Base,
      diff.seq2Base,
      diff.type,
    ]),
  ];

  const csvContent = rows
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");

  const seq1Slug = sanitizeFilenamePart(result.seq1Name, "Seq1");
  const seq2Slug = sanitizeFilenamePart(result.seq2Name, "Seq2");
  const filename = `biolab_differences_${algorithmSlug}_${seq1Slug}_vs_${seq2Slug}_${buildSessionStamp()}.csv`;

  triggerCsvDownload(csvContent, filename);
  return filename;
     }
