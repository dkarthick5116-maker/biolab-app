// src/engines/alignment/alignmentEngine.ts (Part 1 of 2)

export type SequenceType = 'dna' | 'rna' | 'protein';
export type AlignmentType = 'global' | 'local';

export interface ScoringParameters {
  match: number;
  mismatch: number;
  gapOpen: number;
  gapExtend: number;
  matrixName?: 'BLOSUM62' | 'BLOSUM50' | 'PAM250';
}

export interface AlignmentResult {
  score: number;
  alignedSeq1: string;
  alignedSeq2: string;
  matches: number;
  mismatches: number;
  gaps: number;
  alignmentLength: number;
  identityPercent: number;
  similarityPercent?: number;
  startPos1?: number;
  endPos1?: number;
  startPos2?: number;
  endPos2?: number;
  differences: Array<{
    position: number;       // 1-based alignment column
    seq1Pos: number | null; // 1-based sequence 1 position or null (gap)
    seq2Pos: number | null; // 1-based sequence 2 position or null (gap)
    res1: string;
    res2: string;
    type: 'substitution' | 'insertion' | 'deletion' | 'match';
  }>;
}

// Standard NCBI 24x24 BLOSUM62 matrix (20 standard amino acids + B, Z, X, *)
export const BLOSUM62: Record<string, Record<string, number>> = {
  A: { A: 4, R: -1, N: -2, D: -2, C: 0, Q: -1, E: -1, G: 0, H: -2, I: -1, L: -1, K: -1, M: -1, F: -2, P: -1, S: 1, T: 0, W: -3, Y: -2, V: 0, B: -2, Z: -1, X: -1, '*': -4 },
  R: { A: -1, R: 5, N: 0, D: -2, C: -3, Q: 1, E: 0, G: -2, H: 0, I: -3, L: -2, K: 2, M: -1, F: -3, P: -2, S: -1, T: -1, W: -3, Y: -2, V: -3, B: -1, Z: 0, X: -1, '*': -4 },
  N: { A: -2, R: 0, N: 6, D: 1, C: -3, Q: 0, E: 0, G: 0, H: 1, I: -3, L: -3, K: 0, M: -2, F: -3, P: -2, S: 1, T: 0, W: -4, Y: -2, V: -3, B: 3, Z: 0, X: -1, '*': -4 },
  D: { A: -2, R: -2, N: 1, D: 6, C: -3, Q: 0, E: 2, G: -1, H: -1, I: -3, L: -4, K: -1, M: -3, F: -3, P: -1, S: 0, T: -1, W: -4, Y: -3, V: -3, B: 4, Z: 1, X: -1, '*': -4 },
  C: { A: 0, R: -3, N: -3, D: -3, C: 9, Q: -3, E: -4, G: -3, H: -3, I: -1, L: -1, K: -3, M: -1, F: -2, P: -3, S: -1, T: -1, W: -2, Y: -2, V: -1, B: -3, Z: -3, X: -2, '*': -4 },
  Q: { A: -1, R: 1, N: 0, D: 0, C: -3, Q: 5, E: 2, G: -2, H: 0, I: -3, L: -2, K: 1, M: 0, F: -3, P: -1, S: 0, T: -1, W: -2, Y: -1, V: -2, B: 0, Z: 3, X: -1, '*': -4 },
  E: { A: -1, R: 0, N: 0, D: 2, C: -4, Q: 2, E: 5, G: -2, H: 0, I: -3, L: -3, K: 1, M: -2, F: -3, P: -1, S: 0, T: -1, W: -3, Y: -2, V: -2, B: 1, Z: 4, X: -1, '*': -4 },
  G: { A: 0, R: -2, N: 0, D: -1, C: -3, Q: -2, E: -2, G: 6, H: -2, I: -4, L: -4, K: -2, M: -3, F: -3, P: -2, S: 0, T: -2, W: -2, Y: -3, V: -3, B: -1, Z: -2, X: -1, '*': -4 },
  H: { A: -2, R: 0, N: 1, D: -1, C: -3, Q: 0, E: 0, G: -2, H: 8, I: -3, L: -3, K: -1, M: -2, F: -1, P: -2, S: -1, T: -2, W: -2, Y: 2, V: -3, B: 0, Z: 0, X: -1, '*': -4 },
  I: { A: -1, R: -3, N: -3, D: -3, C: -1, Q: -3, E: -3, G: -4, H: -3, I: 4, L: 2, K: -3, M: 1, F: 0, P: -3, S: -2, T: -1, W: -3, Y: -1, V: 3, B: -3, Z: -3, X: -1, '*': -4 },
  L: { A: -1, R: -2, N: -3, D: -4, C: -1, Q: -2, E: -3, G: -4, H: -3, I: 2, L: 4, K: -2, M: 2, F: 0, P: -3, S: -2, T: -1, W: -2, Y: -1, V: 1, B: -4, Z: -3, X: -1, '*': -4 },
  K: { A: -1, R: 2, N: 0, D: -1, C: -3, Q: 1, E: 1, G: -2, H: -1, I: -3, L: -2, K: 5, M: -1, F: -3, P: -1, S: 0, T: -1, W: -3, Y: -2, V: -2, B: 0, Z: 1, X: -1, '*': -4 },
  M: { A: -1, R: -1, N: -2, D: -3, C: -1, Q: 0, E: -2, G: -3, H: -2, I: 1, L: 2, K: -1, M: 5, F: 0, P: -2, S: -1, T: -1, W: -1, Y: -1, V: 1, B: -3, Z: -2, X: -1, '*': -4 },
  F: { A: -2, R: -3, N: -3, D: -3, C: -2, Q: -3, E: -3, G: -3, H: -1, I: 0, L: 0, K: -3, M: 0, F: 6, P: -4, S: -2, T: -2, W: 1, Y: 3, V: -1, B: -3, Z: -3, X: -1, '*': -4 },
  P: { A: -1, R: -2, N: -2, D: -1, C: -3, Q: -1, E: -1, G: -2, H: -2, I: -3, L: -3, K: -1, M: -2, F: -4, P: 7, S: -1, T: -1, W: -4, Y: -3, V: -2, B: -2, Z: -1, X: -2, '*': -4 },
  S: { A: 1, R: -1, N: 1, D: 0, C: -1, Q: 0, E: 0, G: 0, H: -1, I: -2, L: -2, K: 0, M: -1, F: -2, P: -1, S: 4, T: 1, W: -3, Y: -2, V: -2, B: 0, Z: 0, X: 0, '*': -4 },
  T: { A: 0, R: -1, N: 0, D: -1, C: -1, Q: -1, E: -1, G: -2, H: -2, I: -1, L: -1, K: -1, M: -1, F: -2, P: -1, S: 1, T: 5, W: -2, Y: -2, V: 0, B: -1, Z: -1, X: 0, '*': -4 },
  W: { A: -3, R: -3, N: -4, D: -4, C: -2, Q: -2, E: -3, G: -2, H: -2, I: -3, L: -2, K: -3, M: -1, F: 1, P: -4, S: -3, T: -2, W: 11, Y: 2, V: -3, B: -4, Z: -3, X: -2, '*': -4 },
  Y: { A: -2, R: -2, N: -2, D: -3, C: -2, Q: -1, E: -2, G: -3, H: 2, I: -1, L: -1, K: -2, M: -1, F: 3, P: -3, S: -2, T: -2, W: 2, Y: 7, V: -1, B: -3, Z: -2, X: -1, '*': -4 },
  V: { A: 0, R: -3, N: -3, D: -3, C: -1, Q: -2, E: -2, G: -3, H: -3, I: 3, L: 1, K: -2, M: 1, F: -1, P: -2, S: -2, T: 0, W: -3, Y: -1, V: 4, B: -3, Z: -3, X: -1, '*': -4 },
  B: { A: -2, R: -1, N: 3, D: 4, C: -3, Q: 0, E: 1, G: -1, H: 0, I: -3, L: -4, K: 0, M: -3, F: -3, P: -2, S: 0, T: -1, W: -4, Y: -3, V: -3, B: 4, Z: 1, X: -1, '*': -4 },
  Z: { A: -1, R: 0, N: 0, D: 1, C: -3, Q: 3, E: 4, G: -2, H: 0, I: -3, L: -3, K: 1, M: -2, F: -3, P: -1, S: 0, T: -1, W: -3, Y: -2, V: -3, B: 1, Z: 4, X: -1, '*': -4 },
  X: { A: -1, R: -1, N: -1, D: -1, C: -2, Q: -1, E: -1, G: -1, H: -1, I: -1, L: -1, K: -1, M: -1, F: -1, P: -2, S: 0, T: 0, W: -2, Y: -1, V: -1, B: -1, Z: -1, X: -1, '*': -4 },
  '*': { A: -4, R: -4, N: -4, D: -4, C: -4, Q: -4, E: -4, G: -4, H: -4, I: -4, L: -4, K: -4, M: -4, F: -4, P: -4, S: -4, T: -4, W: -4, Y: -4, V: -4, B: -4, Z: -4, X: -4, '*': 1 },
};

export function parseFastaInput(input: string): { header: string; sequence: string } {
  const lines = input.trim().split('\n');
  let header = '';
  let sequence = '';
  if (lines.length > 0 && lines[0].startsWith('>')) {
    header = lines[0].substring(1).trim();
    sequence = lines.slice(1).join('');
  } else {
    sequence = lines.join('');
  }
  return { header, sequence: sequence.replace(/\s+/g, '').toUpperCase() };
}

export function validateSequence(
  raw: string,
  type: SequenceType
): { cleaned: string; isValid: boolean; invalidSymbols: Array<{ symbol: string; position: number }> } {
  const { sequence } = parseFastaInput(raw);
  const validSet =
    type === 'dna'
      ? new Set(['A', 'T', 'G', 'C', 'R', 'Y', 'S', 'W', 'K', 'M', 'B', 'D', 'H', 'V', 'N'])
      : type === 'rna'
      ? new Set(['A', 'U', 'G', 'C', 'R', 'Y', 'S', 'W', 'K', 'M', 'B', 'D', 'H', 'V', 'N'])
      : new Set(['A', 'R', 'N', 'D', 'C', 'Q', 'E', 'G', 'H', 'I', 'L', 'K', 'M', 'F', 'P', 'S', 'T', 'W', 'Y', 'V', 'B', 'Z', 'X', '*']);

  const invalidSymbols: Array<{ symbol: string; position: number }> = [];
  for (let i = 0; i < sequence.length; i++) {
    const char = sequence[i];
    if (!validSet.has(char)) {
      invalidSymbols.push({ symbol: char, position: i + 1 });
    }
  }

  return {
    cleaned: sequence,
    isValid: invalidSymbols.length === 0 && sequence.length > 0,
    invalidSymbols,
  };
}

export function getScore(a: string, b: string, type: SequenceType, params: ScoringParameters): number {
  if (type === 'protein') {
    const row = BLOSUM62[a];
    if (row && row[b] !== undefined) {
      return row[b];
    }
    throw new Error(`Unsupported amino acid residue pair in BLOSUM62 lookup: '${a}' vs '${b}'`);
  }
  return a === b ? params.match : params.mismatch;
      }
  // src/engines/alignment/alignmentEngine.ts (Part 2 of 2)

export function computeNeedlemanWunsch(
  seq1: string,
  seq2: string,
  type: SequenceType,
  params: ScoringParameters
): AlignmentResult {
  const n = seq1.length;
  const m = seq2.length;
  const gap = params.gapOpen;

  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  const ptr: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = 0; i <= n; i++) {
    dp[i][0] = i * gap;
    ptr[i][0] = 2;
  }
  for (let j = 0; j <= m; j++) {
    dp[0][j] = j * gap;
    ptr[0][j] = 3;
  }
  ptr[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const matchScore = dp[i - 1][j - 1] + getScore(seq1[i - 1], seq2[j - 1], type, params);
      const deleteScore = dp[i - 1][j] + gap;
      const insertScore = dp[i][j - 1] + gap;

      if (matchScore >= deleteScore && matchScore >= insertScore) {
        dp[i][j] = matchScore;
        ptr[i][j] = 1;
      } else if (deleteScore >= insertScore) {
        dp[i][j] = deleteScore;
        ptr[i][j] = 2;
      } else {
        dp[i][j] = insertScore;
        ptr[i][j] = 3;
      }
    }
  }

  // Traceback
  let i = n;
  let j = m;
  let aligned1 = '';
  let aligned2 = '';

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && ptr[i][j] === 1) {
      aligned1 = seq1[i - 1] + aligned1;
      aligned2 = seq2[j - 1] + aligned2;
      i--;
      j--;
    } else if (i > 0 && (j === 0 || ptr[i][j] === 2)) {
      aligned1 = seq1[i - 1] + aligned1;
      aligned2 = '-' + aligned2;
      i--;
    } else {
      aligned1 = '-' + aligned1;
      aligned2 = seq2[j - 1] + aligned2;
      j--;
    }
  }

  let matches = 0;
  let mismatches = 0;
  let gaps = 0;
  const diffs: AlignmentResult['differences'] = [];
  let curPos1 = 1;
  let curPos2 = 1;

  for (let c = 0; c < aligned1.length; c++) {
    const alignmentCol = c + 1;
    const res1 = aligned1[c];
    const res2 = aligned2[c];

    const hasSeq1 = res1 !== '-';
    const hasSeq2 = res2 !== '-';

    let diffType: 'match' | 'substitution' | 'insertion' | 'deletion' = 'match';
    let seq1Pos: number | null = null;
    let seq2Pos: number | null = null;

    if (hasSeq1 && hasSeq2) {
      seq1Pos = curPos1;
      seq2Pos = curPos2;
      if (res1 === res2) {
        matches++;
        diffType = 'match';
      } else {
        mismatches++;
        diffType = 'substitution';
      }
      curPos1++;
      curPos2++;
    } else if (hasSeq1 && !hasSeq2) {
      gaps++;
      seq1Pos = curPos1;
      seq2Pos = null;
      diffType = 'deletion';
      curPos1++;
    } else {
      gaps++;
      seq1Pos = null;
      seq2Pos = curPos2;
      diffType = 'insertion';
      curPos2++;
    }

    diffs.push({
      position: alignmentCol,
      seq1Pos,
      seq2Pos,
      res1,
      res2,
      type: diffType,
    });
  }

  const alignmentLength = aligned1.length;
  const identityPercent = alignmentLength > 0 ? parseFloat(((matches / alignmentLength) * 100).toFixed(2)) : 0;

  return {
    score: dp[n][m],
    alignedSeq1: aligned1,
    alignedSeq2: aligned2,
    matches,
    mismatches,
    gaps,
    alignmentLength,
    identityPercent,
    differences: diffs,
  };
}

export function computeSmithWaterman(
  seq1: string,
  seq2: string,
  type: SequenceType,
  params: ScoringParameters
): AlignmentResult {
  const n = seq1.length;
  const m = seq2.length;
  const gap = params.gapOpen;

  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  let maxScore = 0;
  let maxI = 0;
  let maxJ = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const matchScore = dp[i - 1][j - 1] + getScore(seq1[i - 1], seq2[j - 1], type, params);
      const deleteScore = dp[i - 1][j] + gap;
      const insertScore = dp[i][j - 1] + gap;

      dp[i][j] = Math.max(0, matchScore, deleteScore, insertScore);
      if (dp[i][j] > maxScore) {
        maxScore = dp[i][j];
        maxI = i;
        maxJ = j;
      }
    }
  }

  // Traceback from maxI, maxJ until score is 0
  let i = maxI;
  let j = maxJ;
  let aligned1 = '';
  let aligned2 = '';

  while (i > 0 && j > 0 && dp[i][j] > 0) {
    const currentScore = dp[i][j];
    const diagScore = dp[i - 1][j - 1] + getScore(seq1[i - 1], seq2[j - 1], type, params);
    const upScore = dp[i - 1][j] + gap;

    if (currentScore === diagScore) {
      aligned1 = seq1[i - 1] + aligned1;
      aligned2 = seq2[j - 1] + aligned2;
      i--;
      j--;
    } else if (currentScore === upScore) {
      aligned1 = seq1[i - 1] + aligned1;
      aligned2 = '-' + aligned2;
      i--;
    } else {
      aligned1 = '-' + aligned1;
      aligned2 = seq2[j - 1] + aligned2;
      j--;
    }
  }

  const startPos1 = i + 1;
  const startPos2 = j + 1;
  const endPos1 = maxI;
  const endPos2 = maxJ;

  let matches = 0;
  let mismatches = 0;
  let gaps = 0;
  const diffs: AlignmentResult['differences'] = [];
  let curPos1 = startPos1;
  let curPos2 = startPos2;

  for (let c = 0; c < aligned1.length; c++) {
    const alignmentCol = c + 1;
    const res1 = aligned1[c];
    const res2 = aligned2[c];

    const hasSeq1 = res1 !== '-';
    const hasSeq2 = res2 !== '-';

    let diffType: 'match' | 'substitution' | 'insertion' | 'deletion' = 'match';
    let seq1Pos: number | null = null;
    let seq2Pos: number | null = null;

    if (hasSeq1 && hasSeq2) {
      seq1Pos = curPos1;
      seq2Pos = curPos2;
      if (res1 === res2) {
        matches++;
        diffType = 'match';
      } else {
        mismatches++;
        diffType = 'substitution';
      }
      curPos1++;
      curPos2++;
    } else if (hasSeq1 && !hasSeq2) {
      gaps++;
      seq1Pos = curPos1;
      seq2Pos = null;
      diffType = 'deletion';
      curPos1++;
    } else {
      gaps++;
      seq1Pos = null;
      seq2Pos = curPos2;
      diffType = 'insertion';
      curPos2++;
    }

    diffs.push({
      position: alignmentCol,
      seq1Pos,
      seq2Pos,
      res1,
      res2,
      type: diffType,
    });
  }

  const alignmentLength = aligned1.length;
  const identityPercent = alignmentLength > 0 ? parseFloat(((matches / alignmentLength) * 100).toFixed(2)) : 0;

  return {
    score: maxScore,
    alignedSeq1: aligned1,
    alignedSeq2: aligned2,
    matches,
    mismatches,
    gaps,
    alignmentLength,
    identityPercent,
    startPos1,
    endPos1,
    startPos2,
    endPos2,
    differences: diffs,
  };
}

export function computeDotMatrix(
  seq1: string,
  seq2: string,
  windowSize: number,
  threshold: number
): Array<{ x: number; y: number }> {
  const points: Array<{ x: number; y: number }> = [];
  const n = seq1.length;
  const m = seq2.length;

  for (let i = 0; i <= n - windowSize; i++) {
    for (let j = 0; j <= m - windowSize; j++) {
      let matches = 0;
      for (let w = 0; w < windowSize; w++) {
        if (seq1[i + w] === seq2[j + w]) matches++;
      }
      const matchRatio = matches / windowSize;
      if (matchRatio >= threshold / 100) {
        points.push({ x: i + Math.floor(windowSize / 2), y: j + Math.floor(windowSize / 2) });
      }
    }
  }
  return points;
      }
