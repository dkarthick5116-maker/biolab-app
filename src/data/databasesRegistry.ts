import { DatabaseStatus } from '../types';

export const DATABASES_DATA: DatabaseStatus[] = [
  { name: 'NCBI', description: 'National Center for Biotechnology Information Entrez API', status: 'Integration planned' },
  { name: 'UniProt', description: 'Universal Protein Resource comprehensive functional catalog', status: 'Integration planned' },
  { name: 'EMBL-EBI', description: 'European Bioinformatics Institute programmatic tools', status: 'Integration planned' },
  { name: 'Ensembl', description: 'Vertebrate genome annotation and variation data service', status: 'Integration planned' },
  { name: 'PDB', description: 'Protein Data Bank 3D macromolecular structures', status: 'Not connected' },
  { name: 'KEGG', description: 'Kyoto Encyclopedia of Genes and Genomes pathway sets', status: 'Not connected' },
];
