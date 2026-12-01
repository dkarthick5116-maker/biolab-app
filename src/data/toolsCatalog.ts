import { ToolItem } from '../types';

export const TOOLS_DATA: ToolItem[] = [
  { id: 'dna-analyzer', name: 'DNA Analyzer', category: 'Sequence Analysis', description: 'Base frequency calculation, GC/AT skew, reverse complement generation, and sequence validation.', badge: 'Coming Soon' },
  { id: 'rna-analyzer', name: 'RNA Analyzer', category: 'Sequence Analysis', description: 'RNA transcription, secondary structure folding prediction, and codon usage metrics.', badge: 'Coming Soon' },
  { id: 'protein-analyzer', name: 'Protein Analyzer', category: 'Proteomics', description: 'Molecular weight estimation, isoelectric point (pI), and hydropathy profiling.', badge: 'Coming Soon' },
  { id: 'sequence-alignment', name: 'Sequence Alignment', category: 'Sequence Comparison', description: 'Pairwise local (Smith-Waterman) and global (Needleman-Wunsch) alignment matrices.', badge: 'Coming Soon' },
  { id: 'dot-matrix', name: 'Dot Matrix', category: 'Sequence Comparison', description: 'Visual recurrence analysis of repeats, inversions, and sequence similarities.', badge: 'Coming Soon' },
  { id: 'blast-search', name: 'BLAST Search', category: 'Sequence Comparison', description: 'Heuristic biological sequence comparison engine against local and remote reference catalogs.', badge: 'Coming Soon' },
];
