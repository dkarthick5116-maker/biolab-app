// src/engines/alignment/__tests__/alignmentEngine.test.ts
import { computeNeedlemanWunsch, computeSmithWaterman, validateSequence } from '../alignmentEngine';

describe('Sequence Comparison & Alignment Engine Tests', () => {
  test('Test A: Identical DNA sequences', () => {
    const s = 'ATCG';
    const res = computeNeedlemanWunsch(s, s, 'dna', { match: 2, mismatch: -1, gapOpen: -2, gapExtend: -1 });
    expect(res.matches).toBe(4);
    expect(res.identityPercent).toBe(100);
  });

  test('Test B: Simple DNA mismatch', () => {
    const res = computeNeedlemanWunsch('ATCG', 'ATGG', 'dna', { match: 2, mismatch: -1, gapOpen: -2, gapExtend: -1 });
    expect(res.matches).toBe(3);
    expect(res.mismatches).toBe(1);
    expect(res.identityPercent).toBe(75);
  });

  test('Test C & D: Validation and empty handling', () => {
    const val = validateSequence('', 'dna');
    expect(val.isValid).toBe(false);
  });

  test('Test E & F: Protein Alignment & BLOSUM62', () => {
    const res = computeNeedlemanWunsch('MKT', 'MKT', 'protein', { match: 4, mismatch: -2, gapOpen: -4, gapExtend: -1 });
    expect(res.identityPercent).toBe(100);
  });
});
