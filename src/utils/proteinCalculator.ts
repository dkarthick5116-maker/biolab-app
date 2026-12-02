// src/utils/proteinCalculator.ts

export interface AminoAcidInfo {
  code: string;
  name: string;
  threeLetter: string;
  mass: number; // Average isotopic residue mass in Daltons
  hydropathy: number; // Kyte-Doolittle hydropathy scale
  pKa?: number; // Side-chain pKa (if ionizable)
  type: 'positive' | 'negative' | 'polar' | 'nonpolar' | 'aromatic' | 'special';
}

// Average isotopic residue masses (Da)
export const AA_RESIDUE_MASSES: Record<string, number> = {
  A: 71.0788,
  R: 156.1875,
  N: 114.1038,
  D: 115.0886,
  C: 103.1388,
  E: 129.1155,
  Q: 128.1307,
  G: 57.0519,
  H: 137.1411,
  I: 113.1594,
  L: 113.1594,
  K: 128.1741,
  M: 131.1926,
  F: 147.1766,
  P: 97.1167,
  S: 87.0782,
  T: 101.1051,
  W: 186.2132,
  Y: 163.1760,
  V: 99.1326,
  // Special/ambiguous placeholders:
  U: 150.0388, // Sec (Selenocysteine)
  O: 237.3018, // Pyl (Pyrrolysine)
};

export const WATER_MASS = 18.01528; // Da

// Kyte-Doolittle Hydropathy Scale
export const KYTE_DOOLITTLE: Record<string, number> = {
  A: 1.8,
  R: -4.5,
  N: -3.5,
  D: -3.5,
  C: 2.5,
  Q: -3.5,
  E: -3.5,
  G: -0.4,
  H: -3.2,
  I: 4.5,
  L: 3.8,
  K: -3.9,
  M: 1.9,
  F: 2.8,
  P: -1.6,
  S: -0.8,
  T: -0.7,
  W: -0.9,
  Y: -1.3,
  V: 4.2,
};

// pKa values based on the EMBOSS / Bjellqvist standard scale
export const PKA_VALUES = {
  N_TERMINUS: 8.6,
  C_TERMINUS: 3.6,
  C: 8.5,
  D: 3.9,
  E: 4.1,
  H: 6.5,
  K: 10.8,
  R: 12.5,
  Y: 10.1,
};

export const STANDARD_AA = new Set(Object.keys(KYTE_DOOLITTLE));
export const AMBIGUOUS_AA = new Set(['B', 'Z', 'X', 'J']);
export const SPECIAL_AA = new Set(['U', 'O']);

export interface ValidationResult {
  cleanedSequence: string;
  isValid: boolean;
  standardCount: number;
  ambiguousCount: number;
  specialCount: number;
  invalidSymbols: { symbol: string; position: number }[];
  ambiguousSymbols: { symbol: string; position: number }[];
}

export function validateProteinSequence(rawInput: string): ValidationResult {
  // Strip FASTA header line if present
  let seq = rawInput.trim();
  if (seq.startsWith('>')) {
    const lines = seq.split('\n');
    lines.shift(); // remove header
    seq = lines.join('');
  }

  // Remove whitespace and convert to uppercase
  seq = seq.replace(/\s+/g, '').toUpperCase();

  const invalidSymbols: { symbol: string; position: number }[] = [];
  const ambiguousSymbols: { symbol: string; position: number }[] = [];
  let standardCount = 0;
  let ambiguousCount = 0;
  let specialCount = 0;

  for (let i = 0; i < seq.length; i++) {
    const char = seq[i];
    if (STANDARD_AA.has(char)) {
      standardCount++;
    } else if (AMBIGUOUS_AA.has(char)) {
      ambiguousCount++;
      ambiguousSymbols.push({ symbol: char, position: i + 1 });
    } else if (SPECIAL_AA.has(char)) {
      specialCount++;
    } else {
      invalidSymbols.push({ symbol: char, position: i + 1 });
    }
  }

  return {
    cleanedSequence: seq,
    isValid: invalidSymbols.length === 0 && seq.length > 0,
    standardCount,
    ambiguousCount,
    specialCount,
    invalidSymbols,
    ambiguousSymbols,
  };
}

export function calculateMolecularWeight(sequence: string, hasAmbiguous: boolean): { mwDa: number | null; mwKDa: number | null; limitation?: string } {
  if (hasAmbiguous) {
    return {
      mwDa: null,
      mwKDa: null,
      limitation: 'Sequence contains ambiguous residues (B, Z, X, J). Theoretical mass cannot be calculated accurately.',
    };
  }

  let totalResidueMass = 0;
  for (const aa of sequence) {
    if (AA_RESIDUE_MASSES[aa]) {
      totalResidueMass += AA_RESIDUE_MASSES[aa];
    }
  }

  const mwDa = totalResidueMass + WATER_MASS;
  return {
    mwDa: parseFloat(mwDa.toFixed(2)),
    mwKDa: parseFloat((mwDa / 1000).toFixed(4)),
  };
}

export function calculateNetCharge(sequence: string, pH: number): number {
  const countAA = (char: string) => (sequence.match(new RegExp(char, 'g')) || []).length;

  // Terminal charges
  const chargeN = 1 / (1 + Math.pow(10, pH - PKA_VALUES.N_TERMINUS));
  const chargeC = -1 / (1 + Math.pow(10, PKA_VALUES.C_TERMINUS - pH));

  // Positively charged residues: Lys, Arg, His
  const chargeK = countAA('K') * (1 / (1 + Math.pow(10, pH - PKA_VALUES.K)));
  const chargeR = countAA('R') * (1 / (1 + Math.pow(10, pH - PKA_VALUES.R)));
  const chargeH = countAA('H') * (1 / (1 + Math.pow(10, pH - PKA_VALUES.H)));

  // Negatively charged residues: Asp, Glu, Cys, Tyr
  const chargeD = countAA('D') * (-1 / (1 + Math.pow(10, PKA_VALUES.D - pH)));
  const chargeE = countAA('E') * (-1 / (1 + Math.pow(10, PKA_VALUES.E - pH)));
  const chargeCys = countAA('C') * (-1 / (1 + Math.pow(10, PKA_VALUES.C - pH)));
  const chargeY = countAA('Y') * (-1 / (1 + Math.pow(10, PKA_VALUES.Y - pH)));

  return chargeN + chargeC + chargeK + chargeR + chargeH + chargeD + chargeE + chargeCys + chargeY;
}

export function calculateIsoelectricPoint(sequence: string, hasAmbiguous: boolean): { pI: number | null; limitation?: string } {
  if (hasAmbiguous) {
    return {
      pI: null,
      limitation: 'Isoelectric point calculation is unavailable when ambiguous residues are present.',
    };
  }

  // Bisection method for root-finding between pH 0 and 14
  let minPH = 0.0;
  let maxPH = 14.0;
  let pI = 7.0;

  for (let i = 0; i < 50; i++) {
    pI = (minPH + maxPH) / 2;
    const charge = calculateNetCharge(sequence, pI);

    if (Math.abs(charge) < 0.0001) break;

    if (charge > 0) {
      minPH = pI;
    } else {
      maxPH = pI;
    }
  }

  return { pI: parseFloat(pI.toFixed(2)) };
}

export function calculateGRAVY(sequence: string): { score: number | null; limitation?: string } {
  let totalHydropathy = 0;
  let counted = 0;

  for (const aa of sequence) {
    if (KYTE_DOOLITTLE[aa] !== undefined) {
      totalHydropathy += KYTE_DOOLITTLE[aa];
      counted++;
    }
  }

  if (counted === 0) return { score: null, limitation: 'No standard amino acids to compute hydropathy.' };
  return { score: parseFloat((totalHydropathy / sequence.length).toFixed(3)) };
}

export function calculateAliphaticIndex(sequence: string): number {
  const n = sequence.length;
  if (n === 0) return 0;

  const count = (char: string) => (sequence.match(new RegExp(char, 'g')) || []).length;

  const xA = (count('A') / n) * 100;
  const xV = (count('V') / n) * 100;
  const xI = (count('I') / n) * 100;
  const xL = (count('L') / n) * 100;

  // Ikai (1980) formula: X(Ala) + a * X(Val) + b * (X(Ile) + X(Leu)) where a = 2.9, b = 3.9
  const index = xA + 2.9 * xV + 3.9 * (xI + xL);
  return parseFloat(index.toFixed(2));
}

export function calculateExtinctionCoefficients(sequence: string): { reduced: number; oxidized: number } {
  const countW = (sequence.match(/W/g) || []).length;
  const countY = (sequence.match(/Y/g) || []).length;
  const countC = (sequence.match(/C/g) || []).length;

  // Molar extinction coefficients at 280 nm:
  // Trp: 5500 M^-1 cm^-1, Tyr: 1490 M^-1 cm^-1, Cystine: 125 M^-1 cm^-1
  const reduced = countW * 5500 + countY * 1490;
  const oxidized = countW * 5500 + countY * 1490 + Math.floor(countC / 2) * 125;

  return { reduced, oxidized };
}

export function calculateHydropathyProfile(sequence: string, windowSize: number): { position: number; residue: string; score: number }[] {
  const points: { position: number; residue: string; score: number }[] = [];
  const halfWindow = Math.floor(windowSize / 2);

  for (let i = halfWindow; i < sequence.length - halfWindow; i++) {
    let windowSum = 0;
    let validCount = 0;

    for (let w = i - halfWindow; w <= i + halfWindow; w++) {
      const aa = sequence[w];
      if (KYTE_DOOLITTLE[aa] !== undefined) {
        windowSum += KYTE_DOOLITTLE[aa];
        validCount++;
      }
    }

    if (validCount > 0) {
      points.push({
        position: i + 1,
        residue: sequence[i],
        score: parseFloat((windowSum / validCount).toFixed(3)),
      });
    }
  }

  return points;
  }
