export interface DNAStats {
  length: number;
  counts: { A: number; T: number; G: number; C: number; Ambiguous: number };
  percentages: { A: string; T: string; G: string; C: string; Ambiguous: string };
  gcPercent: string;
  atPercent: string;
}

export interface ORFResult {
  frame: number;
  start: number;
  end: number;
  length: number;
  protein: string;
}

const COMPLEMENT_MAP: Record<string, string> = {
  A: 'T', T: 'A', G: 'C', C: 'G',
  U: 'A', a: 't', t: 'a', g: 'c', c: 'g', u: 'a',
  N: 'N', R: 'Y', Y: 'R', S: 'S', W: 'W',
  K: 'M', M: 'K', B: 'V', D: 'H', H: 'D', V: 'B'
};

const STANDARD_GENETIC_CODE: Record<string, string> = {
  TTT: 'F', TTC: 'F', TTA: 'L', TTG: 'L', TCT: 'S', TCC: 'S', TCA: 'S', TCG: 'S',
  TAT: 'Y', TAC: 'Y', TAA: '*', TAG: '*', TGT: 'C', TGC: 'C', TGA: '*', TGG: 'W',
  CTT: 'L', CTC: 'L', CTA: 'L', CTG: 'L', CCT: 'P', CCC: 'P', CCA: 'P', CCG: 'P',
  CAT: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q', CGT: 'R', CGC: 'R', CGA: 'R', CGG: 'R',
  ATT: 'I', ATC: 'I', ATA: 'I', ATG: 'M', ACT: 'T', ACC: 'T', ACA: 'T', ACG: 'T',
  AAT: 'N', AAC: 'N', AAA: 'K', AAG: 'K', AGT: 'S', AGC: 'S', AGA: 'R', AGG: 'R',
  GTT: 'V', GTC: 'V', GTA: 'V', GTG: 'V', GCT: 'A', GCC: 'A', GCA: 'A', GCG: 'A',
  GAT: 'D', GAC: 'D', GAA: 'E', GAG: 'E', GGT: 'G', GGC: 'G', GGA: 'G', GGG: 'G'
};

export function parseFastaOrRaw(input: string): { header: string; rawSeq: string } {
  const lines = input.split(/\r?\n/);
  let header = '';
  const seqLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('>')) {
      if (!header) header = line.slice(1).trim();
    } else {
      seqLines.push(line.trim());
    }
  }
  return { header, rawSeq: seqLines.join('').replace(/\s+/g, '') };
}

export function validateAndCleanDNA(rawSeq: string) {
  const upper = rawSeq.toUpperCase();
  const validChars = new Set(['A', 'T', 'G', 'C', 'N', 'R', 'Y', 'S', 'W', 'K', 'M', 'B', 'D', 'H', 'V']);
  const invalidPositions: { char: string; index: number }[] = [];

  for (let i = 0; i < upper.length; i++) {
    if (!validChars.has(upper[i])) {
      invalidPositions.push({ char: upper[i], index: i + 1 });
    }
  }

  return {
    cleaned: upper,
    isValid: invalidPositions.length === 0,
    invalidPositions
  };
}

export function calculateStats(seq: string): DNAStats | null {
  const length = seq.length;
  if (length === 0) return null;

  const counts = { A: 0, T: 0, G: 0, C: 0, Ambiguous: 0 };
  for (const char of seq) {
    if (char in counts && char !== 'Ambiguous') {
      counts[char as 'A' | 'T' | 'G' | 'C']++;
    } else {
      counts.Ambiguous++;
    }
  }

  const gcCount = counts.G + counts.C;
  const atCount = counts.A + counts.T;

  return {
    length,
    counts,
    percentages: {
      A: ((counts.A / length) * 100).toFixed(2),
      T: ((counts.T / length) * 100).toFixed(2),
      G: ((counts.G / length) * 100).toFixed(2),
      C: ((counts.C / length) * 100).toFixed(2),
      Ambiguous: ((counts.Ambiguous / length) * 100).toFixed(2)
    },
    gcPercent: ((gcCount / length) * 100).toFixed(2),
    atPercent: ((atCount / length) * 100).toFixed(2)
  };
}

export function getReverse(seq: string): string {
  return seq.split('').reverse().join('');
}

export function getComplement(seq: string): string {
  return seq.split('').map(base => COMPLEMENT_MAP[base] || base).join('');
}

export function getReverseComplement(seq: string): string {
  return getComplement(getReverse(seq));
}

export function transcribeDNA(seq: string): string {
  return seq.replace(/T/g, 'U');
}

export function translateDNA(seq: string, frame = 1): string {
  let protein = '';
  const startIndex = frame - 1;
  for (let i = startIndex; i < seq.length - 2; i += 3) {
    const codon = seq.slice(i, i + 3).replace(/U/g, 'T');
    if (codon.length === 3) {
      protein += STANDARD_GENETIC_CODE[codon] || 'X';
    }
  }
  return protein;
}

export function findORFs(seq: string, minLength = 30): ORFResult[] {
  const orfs: ORFResult[] = [];
  const frames = [1, 2, 3];

  frames.forEach(frame => {
    const translated = translateDNA(seq, frame);
    let startIdx = -1;
    for (let i = 0; i < translated.length; i++) {
      if (translated[i] === 'M' && startIdx === -1) {
        startIdx = i;
      } else if (translated[i] === '*' && startIdx !== -1) {
        const pep = translated.slice(startIdx, i + 1);
        if (pep.length * 3 >= minLength) {
          orfs.push({
            frame,
            start: startIdx * 3 + frame,
            end: i * 3 + 2 + frame,
            length: (i - startIdx + 1) * 3,
            protein: pep
          });
        }
        startIdx = -1;
      }
    }
  });

  return orfs.sort((a, b) => b.length - a.length);
}
