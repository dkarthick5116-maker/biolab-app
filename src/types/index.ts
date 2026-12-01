export type Category = 
  | 'All'
  | 'Sequence Analysis' 
  | 'Sequence Comparison' 
  | 'Genomics' 
  | 'Proteomics' 
  | 'Molecular Biology' 
  | 'Biological Databases';

export interface ToolItem {
  id: string;
  name: string;
  category: Category;
  description: string;
  badge: 'Coming Soon' | 'In Development';
}

export interface DatabaseStatus {
  name: string;
  description: string;
  status: 'Integration planned' | 'Not connected';
}
