// src/utils/__tests__/proteinCalculator.test.ts
import {
  validateProteinSequence,
  calculateMolecularWeight,
  calculateIsoelectricPoint,
  calculateGRAVY,
  calculateAliphaticIndex,
  calculateExtinctionCoefficients,
} from '../proteinCalculator';

describe('Protein Analysis Engine Validation', () => {
  test('Sample 1: Standard sequence validation & calculations', () => {
    const seq = 'MKWVTFISLLFLFSSAYS';
    const val = validateProteinSequence(seq);
    expect(val.isValid).toBe(true);
    expect(val.standardCount).toBe(18);

    const mw = calculateMolecularWeight(seq, false);
    expect(mw.mwDa).toBeCloseTo(2109.53, 1);

    const gravy = calculateGRAVY(seq);
    expect(gravy.score).toBeGreaterThan(0); // Hydrophobic signal peptide
  });

  test('Sample 2: Empty and invalid inputs', () => {
    const emptyVal = validateProteinSequence('');
    expect(emptyVal.isValid).toBe(false);

    const invalidVal = validateProteinSequence('MK123$$Z');
    expect(invalidVal.isValid).toBe(false);
    expect(invalidVal.invalidSymbols.length).toBeGreaterThan(0);
  });

  test('Sample 3: Ambiguous residue handling', () => {
    const seq = 'MKWVTFISLLXB';
    const val = validateProteinSequence(seq);
    expect(val.ambiguousCount).toBe(2);

    const mw = calculateMolecularWeight(seq, true);
    expect(mw.mwDa).toBeNull();
    expect(mw.limitation).toBeDefined();

    const pI = calculateIsoelectricPoint(seq, true);
    expect(pI.pI).toBeNull();
  });

  test('Sample 4: Extinction coefficient calculations', () => {
    // 2 Trp (W) and 1 Tyr (Y), reduced
    const seq = 'WWY';
    const ext = calculateExtinctionCoefficients(seq);
    expect(ext.reduced).toBe(2 * 5500 + 1 * 1490);
  });
});
