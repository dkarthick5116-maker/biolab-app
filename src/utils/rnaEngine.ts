export interface RNAStats {
  length: number;
  counts: {
    A: number;
    U: number;
    G: number;
    C: number;
    Ambiguous: number;
  };
  percentages: {
    A: string;
    U: string;
    G: string;
    C: string;
    Ambiguous: string;
  };
  gcPercent: string;
  auPercent: string;
}

export interface RNAORFResult {
  frame: number;
  strand: '+' | '-';
  start: number;
  end: number;
  length: number;
  protein: string;
  proteinThreeLetter: string;
}

export interface CodonTranslationItem {
  codon: string;
  aminoAcidOne: string;
  aminoAcidThree: string;
  isStop: boolean;
  isStart: boolean;
}

// IUPAC RNA Complement Map (A <-> U, G <-> C, and ambiguity pairs)
export const RNA_COMPLEMENT_MAP: Record<string, string> = {
  A: 'U',
  U: 'A',
  G: 'C',
  C: 'G',
  N: 'N',
  R: 'Y', // Purine (A|G) -> Pyrimidine (U|C)
  Y: 'R', // Pyrimidine (U|C) -> Purine (A|G)
  S: 'S', // G|C -> C|G
  W: 'W', // A|U -> U|A
  K: 'M', // G|U -> C|A
  M: 'K', // A|C -> U|G
  B: 'V', // C|G|U -> G|C|A
  D: 'H', // A|G|U -> U|C|A
  H: 'D', // A|C|U -> U|G|A
  V: 'B', // A|C|G -> U|G|C
};

export const RNA_GENETIC_CODE: Record<string, { one: string; three: string; name: string }> = {
  UUU: { one: 'F', three: 'Phe', name: 'Phenylalanine' },
  UUC: { one: 'F', three: 'Phe', name: 'Phenylalanine' },
  UUA: { one: 'L', three: 'Leu', name: 'Leucine' },
  UUG: { one: 'L', three: 'Leu', name: 'Leucine' },
  UCU: { one: 'S', three: 'Ser', name: 'Serine' },
  UCC: { one: 'S', three: 'Ser', name: 'Serine' },
  UCA: { one: 'S', three: 'Ser', name: 'Serine' },
  UCG: { one: 'S', three: 'Ser', name: 'Serine' },
  UAU: { one: 'Y', three: 'Tyr', name: 'Tyrosine' },
  UAC: { one: 'Y', three: 'Tyr', name: 'Tyrosine' },
  UAA: { one: '*', three: 'Stop', name: 'Ochre (Stop)' },
  UAG: { one: '*', three: 'Stop', name: 'Amber (Stop)' },
  UGU: { one: 'C', three: 'Cys', name: 'Cysteine' },
  UGC: { one: 'C', three: 'Cys', name: 'Cysteine' },
  UGA: { one: '*', three: 'Stop', name: 'Opal (Stop)' },
  UGG: { one: 'W', three: 'Trp', name: 'Tryptophan' },

  CUU: { one: 'L', three: 'Leu', name: 'Leucine' },
  CUC: { one: 'L', three: 'Leu', name: 'Leucine' },
  CUA: { one: 'L', three: 'Leu', name: 'Leucine' },
  CUG: { one: 'L', three: 'Leu', name: 'Leucine' },
  CCU: { one: 'P', three: 'Pro', name: 'Proline' },
  CCC: { one: 'P', three: 'Pro', name: 'Proline' },
  CCA: { one: 'P', three: 'Pro', name: 'Proline' },
  CCG: { one: 'P', three: 'Pro', name: 'Proline' },
  CAU: { one: 'H', three: 'His', name: 'Histidine' },
  CAC: { one: 'H', three: 'His', name: 'Histidine' },
  CAA: { one: 'Q', three: 'Gln', name: 'Glutamine' },
  CAG: { one: 'Q', three: 'Gln', name: 'Glutamine' },
  CGU: { one: 'R', three: 'Arg', name: 'Arginine' },
  CGC: { one: 'R', three: 'Arg', name: 'Arginine' },
  CGA: { one: 'R', three: 'Arg', name: 'Arginine' },
  CGG: { one: 'R', three: 'Arg', name: 'Arginine' },

  AUU: { one: 'I', three: 'Ile', name: 'Isoleucine' },
  AUC: { one: 'I', three: 'Ile', name: 'Isoleucine' },
  AUA: { one: 'I', three: 'Ile', name: 'Isoleucine' },
  AUG: { one: 'M', three: 'Met', name: 'Methionine (Start)' },
  ACU: { one: 'T', three: 'Thr', name: 'Threonine' },
  ACC: { one: 'T', three: 'Thr', name: 'Threonine' },
  ACA: { one: 'T', three: 'Thr', name: 'Threonine' },
  ACG: { one: 'T', three: 'Thr', name: 'Threonine' },
  AAU: { one: 'N', three: 'Asn', name: 'Asparagine' },
  AAC: { one: 'N', three: 'Asn', name: 'Asparagine' },
  AAA: { one: 'K', three: 'Lys', name: 'Lysine' },
  AAG: { one: 'K', three: 'Lys', name: 'Lysine' },
  AGU: { one: 'S', three: 'Ser', name: 'Serine' },
  AGC: { one: 'S', three: 'Ser', name: 'Serine' },
  AGA: { one: 'R', three: 'Arg', name: 'Arginine' },
  AGG: { one: 'R', three: 'Arg', name: 'Arginine' },

  GUU: { one: 'V', three: 'Val', name: 'Valine' },
  GUC: { one: 'V', three: 'Val', name: 'Valine' },
  GUA: { one: 'V', three: 'Val', name: 'Valine' },
  GUG: { one: 'V', three: 'Val', name: 'Valine' },
  GCU: { one: 'A', three: 'Ala', name: 'Alanine' },
  GCC: { one: 'A', three: 'Ala', name: 'Alanine' },
  GCA: { one: 'A', three: 'Ala', name: 'Alanine' },
  GCG: { one: 'A', three: 'Ala', name: 'Alanine' },
  GAU: { one: 'D', three: 'Asp', name: 'Aspartic Acid' },
  GAC: { one: 'D', three: 'Asp', name: 'Aspartic Acid' },
  GAA: { one: 'E', three: 'Glu', name: 'Glutamic Acid' },
  GAG: { one: 'E', three: 'Glu', name: 'Glutamic Acid' },
  GGU: { one: 'G', three: 'Gly', name: 'Glycine' },
  GGC: { one: 'G', three: 'Gly', name: 'Glycine' },
  GGA: { one: 'G', three: 'Gly', name: 'Glycine' },
  GGG: { one: 'G', three: 'Gly', name: 'Glycine' }
};

export function parseRNAFastaOrRaw(input: string): { header: string; rawSeq: string } {
  const lines = input.split(/\r?\n/);
  let header = '';
  const seqLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('>')) {
      if (!header) header = trimmed.slice(1).trim();
    } else if (trimmed.length > 0) {
      seqLines.push(trimmed);
    }
  }

  return {
    header: header || 'RNA_Sequence',
    rawSeq: seqLines.join('').replace(/\s+/g, '')
  };
}

export function validateRNA(rawSeq: string) {
  const upper = rawSeq.toUpperCase();
  const standardSet = new Set(['A', 'U', 'G', 'C']);
  const ambiguousSet = new Set(['N', 'R', 'Y', 'S', 'W', 'K', 'M', 'B', 'D', 'H', 'V']);
  
  const invalidPositions: { char: string; index: number }[] = [];
  let standardCount = 0;
  let ambiguousCount = 0;

  for (let i = 0; i < upper.length; i++) {
    const char = upper[i];
    if (standardSet.has(char)) {
      standardCount++;
    } else if (ambiguousSet.has(char)) {
      ambiguousCount++;
    } else {
      invalidPositions.push({ char, index: i + 1 });
    }
  }

  return {
    cleaned: upper,
    isValid: invalidPositions.length === 0 && upper.length > 0,
    hasDNAThymine: upper.includes('T'),
    invalidPositions,
    standardCount,
    ambiguousCount
  };
}

export function calculateRNAStats(seq: string): RNAStats | null {
  const length = seq.length;
  if (length === 0) return null;

  const counts = { A: 0, U: 0, G: 0, C: 0, Ambiguous: 0 };

  for (let i = 0; i < length; i++) {
    const char = seq[i];
    if (char === 'A') counts.A++;
    else if (char === 'U') counts.U++;
    else if (char === 'G') counts.G++;
    else if (char === 'C') counts.C++;
    else counts.Ambiguous++;
  }

  const gc = counts.G + counts.C;
  const au = counts.A + counts.U;

  return {
    length,
    counts,
    percentages: {
      A: ((counts.A / length) * 100).toFixed(2),
      U: ((counts.U / length) * 100).toFixed(2),
      G: ((counts.G / length) * 100).toFixed(2),
      C: ((counts.C / length) * 100).toFixed(2),
      Ambiguous: ((counts.Ambiguous / length) * 100).toFixed(2),
    },
    gcPercent: ((gc / length) * 100).toFixed(2),
    auPercent: ((au / length) * 100).toFixed(2),
  };
}

export function getRNAReverse(seq: string): string {
  return seq.split('').reverse().join('');
}

export function getRNAComplement(seq: string): string {
  return seq
    .split('')
    .map(base => RNA_COMPLEMENT_MAP[base] || base)
    .join('');
}

export function getRNAReverseComplement(seq: string): string {
  return getRNAComplement(getRNAReverse(seq));
}

export function translateRNACodons(seq: string, frame = 1): CodonTranslationItem[] {
  const items: CodonTranslationItem[] = [];
  const startIdx = frame - 1;

  for (let i = startIdx; i <= seq.length - 3; i += 3) {
    const codon = seq.slice(i, i + 3);
    const entry = RNA_GENETIC_CODE[codon];
    const aaOne = entry ? entry.one : 'X';
    const aaThree = entry ? entry.three : 'Unk';
    items.push({
      codon,
      aminoAcidOne: aaOne,
      aminoAcidThree: aaThree,
      isStop: aaOne === '*',
      isStart: codon === 'AUG'
    });
  }

  return items;
}

export function translateRNAToProtein(seq: string, frame = 1): string {
  const items = translateRNACodons(seq, frame);
  return items.map(it => it.aminoAcidOne).join('');
}

export function findRNAORFs(seq: string, minLengthBp = 30, includeReverseStrand = false): RNAORFResult[] {
  const orfs: RNAORFResult[] = [];

  const scanStrand = (strandSeq: string, strand: '+' | '-') => {
    [1, 2, 3].forEach((frame) => {
      const codons = translateRNACodons(strandSeq, frame);
      const startIndices: number[] = [];

      codons.forEach((item, codonIdx) => {
        if (item.isStart) {
          startIndices.push(codonIdx);
        } else if (item.isStop && startIndices.length > 0) {
          while (startIndices.length > 0) {
            const sIdx = startIndices.shift()!;
            const orfCodons = codons.slice(sIdx, codonIdx + 1);
            const protOne = orfCodons.map(c => c.aminoAcidOne).join('');
            const protThree = orfCodons.map(c => c.aminoAcidThree).join('-');
            const lengthBp = (codonIdx - sIdx + 1) * 3;

            if (lengthBp >= minLengthBp) {
              const startPos = (frame - 1) + (sIdx * 3) + 1;
              const endPos = (frame - 1) + ((codonIdx + 1) * 3);

              orfs.push({
                frame,
                strand,
                start: startPos,
                end: endPos,
                length: lengthBp,
                protein: protOne,
                proteinThreeLetter: protThree
              });
            }
          }
        }
      });
    });
  };

  scanStrand(seq, '+');
  if (includeReverseStrand) {
    const rc = getRNAReverseComplement(seq);
    scanStrand(rc, '-');
  }

  return orfs.sort((a, b) => b.length - a.length);
    }
      
